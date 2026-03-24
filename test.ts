import { LIQUIDITY_STATE_LAYOUT_V4 } from "@raydium-io/raydium-sdk";
import { Connection, PublicKey } from "@solana/web3.js";
import {
  COMMITMENT_LEVEL,
  RPC_ENDPOINT,
  RPC_WEBSOCKET_ENDPOINT,
} from "./constants";
import axios from "axios";
import { getPumpData, getPumpDataAndSubscribe } from "./pumpfun";

const solanaConnection = new Connection(RPC_ENDPOINT, {
  wsEndpoint: RPC_WEBSOCKET_ENDPOINT,
});

async function getPricefromCA(address: string): Promise<number> {
  const pubKey = new PublicKey(address);
  const raydiumRes = await axios.get(
    `https://api-v3.raydium.io/pools/info/mint?mint1=${pubKey.toBase58()}&mint2=So11111111111111111111111111111111111111112&poolType=all&poolSortField=default&sortType=desc&pageSize=1&page=1`
  );
  if (raydiumRes == null || raydiumRes.data.data.data.length < 1) {
    console.log("Not exist in Raydium, Finding in Pump.fun");
    await getPumpData(address);
    return -1;
  }
  const price =
    raydiumRes.data.data.data[0].mintAmountA /
    raydiumRes.data.data.data[0].mintAmountB;
  console.log("TokenPrice: ", price.toFixed(11));
  return price;
}

async function getPricefromCAAndSubscribe(address: string): Promise<number> {
  const pubKey = new PublicKey(address);
  const raydiumRes = await axios.get(
    `https://api-v3.raydium.io/pools/info/mint?mint1=${pubKey.toBase58()}&mint2=So11111111111111111111111111111111111111112&poolType=all&poolSortField=default&sortType=desc&pageSize=1&page=1`
  );
  if (raydiumRes == null || raydiumRes.data.data.data.length < 1) {
    console.log("Not exist in Raydium, Finding in Pump.fun");
    await getPumpDataAndSubscribe(address);
    return -1;
  }
  const dexId = raydiumRes.data.data.data[0].id;
  console.log("Pool Address: ", dexId);
  const price =
    raydiumRes.data.data.data[0].mintAmountA /
    raydiumRes.data.data.data[0].mintAmountB;
  const accountResp = await solanaConnection.getAccountInfo(
    new PublicKey(dexId),
    COMMITMENT_LEVEL
  );
  if (accountResp) {
    const pullData = LIQUIDITY_STATE_LAYOUT_V4.decode(accountResp.data);
    solanaConnection.onAccountChange(
      new PublicKey(pullData.quoteVault.toString()),
      async (data) => {
        const quoteAccountRes = await solanaConnection.getTokenAccountBalance(
          new PublicKey(pullData.quoteVault.toString()),
          COMMITMENT_LEVEL
        );
        const baseAccountRes = await solanaConnection.getTokenAccountBalance(
          new PublicKey(pullData.baseVault.toString()),
          COMMITMENT_LEVEL
        );
        if (baseAccountRes && quoteAccountRes) {
          console.log(
            "Changed Price: ",
            baseAccountRes.value.uiAmount && quoteAccountRes.value.uiAmount
              ? (
                  baseAccountRes.value.uiAmount / quoteAccountRes.value.uiAmount
                ).toFixed(11)
              : null
          );
        }
      },
      COMMITMENT_LEVEL
    );
  } else {
    console.error("Error: Not valid pool address");
  }

  console.log("TokenPrice: ", price.toFixed(11));
  return price;
}

getPricefromCAAndSubscribe("EdhTCqUxXRWQcUd5Fonyz9rapHAB6mABAuVkmPrtpump");
