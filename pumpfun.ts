import { LAMPORTS_PER_SOL, PublicKey, Connection } from "@solana/web3.js";
import { PUMP_FUN_PROGRAM, TOKEN_DECIMALS } from "./constants";
import { readBigUintLE } from "./utils";

import {
  COMMITMENT_LEVEL,
  RPC_ENDPOINT,
  RPC_WEBSOCKET_ENDPOINT,
} from "./constants";

const connection = new Connection(RPC_ENDPOINT, {
  wsEndpoint: RPC_WEBSOCKET_ENDPOINT,
});

export async function getPumpDataAndSubscribe(
  mintAddress: string
): Promise<Number | null> {
  const mint = new PublicKey(mintAddress);
  const mint_account = mint.toBuffer();
  const [bondingCurve] = PublicKey.findProgramAddressSync(
    [Buffer.from("bonding-curve"), mint_account],
    PUMP_FUN_PROGRAM
  );
  const PUMP_CURVE_STATE_OFFSETS = {
    VIRTUAL_TOKEN_RESERVES: 0x08,
    VIRTUAL_SOL_RESERVES: 0x10,
    REAL_TOKEN_RESERVES: 0x18,
    REAL_SOL_RESERVES: 0x20,
    TOTAL_SUPPLY: 0x28,
  };
  const response = await connection.getAccountInfo(bondingCurve);
  if (response === null) {
    console.error("Error: No valid pool exist!");
    return null;
  }
  // Use BigInt to read the big numbers in the data buffer
  const virtualTokenReserves = readBigUintLE(
    response.data,
    PUMP_CURVE_STATE_OFFSETS.VIRTUAL_TOKEN_RESERVES,
    8
  );
  const virtualSolReserves = readBigUintLE(
    response.data,
    PUMP_CURVE_STATE_OFFSETS.VIRTUAL_SOL_RESERVES,
    8
  );
  const price =
    virtualSolReserves /
    LAMPORTS_PER_SOL /
    (virtualTokenReserves / 10 ** TOKEN_DECIMALS);
  if (virtualSolReserves === 0 || virtualTokenReserves === 0) {
    console.log("Error: Invalid Token Reserves");
    return null;
  }
  console.log("price: ", price.toFixed(11));
  connection.onAccountChange(
    bondingCurve,
    async () => {
      const response = await connection.getAccountInfo(bondingCurve);
      if (response) {
        const virtualTokenReserves = readBigUintLE(
          response.data,
          PUMP_CURVE_STATE_OFFSETS.VIRTUAL_TOKEN_RESERVES,
          8
        );
        const virtualSolReserves = readBigUintLE(
          response.data,
          PUMP_CURVE_STATE_OFFSETS.VIRTUAL_SOL_RESERVES,
          8
        );
        const price =
          virtualSolReserves /
          LAMPORTS_PER_SOL /
          (virtualTokenReserves / 10 ** TOKEN_DECIMALS);
        console.log("Price Changed: ", price.toFixed(11));
      } else {
        console.error("Error: Invalid Bonding Curve or Network Error");
      }
    },
    COMMITMENT_LEVEL
  );
  return price;
}

export async function getPumpData(mintAddress: string): Promise<Number | null> {
  const mint = new PublicKey(mintAddress);
  const mint_account = mint.toBuffer();
  const [bondingCurve] = PublicKey.findProgramAddressSync(
    [Buffer.from("bonding-curve"), mint_account],
    PUMP_FUN_PROGRAM
  );
  const PUMP_CURVE_STATE_OFFSETS = {
    VIRTUAL_TOKEN_RESERVES: 0x08,
    VIRTUAL_SOL_RESERVES: 0x10,
    REAL_TOKEN_RESERVES: 0x18,
    REAL_SOL_RESERVES: 0x20,
    TOTAL_SUPPLY: 0x28,
  };
  const response = await connection.getAccountInfo(bondingCurve);
  if (response === null) {
    console.error("Error: No valid pool exist!");
    return null;
  }
  // Use BigInt to read the big numbers in the data buffer
  const virtualTokenReserves = readBigUintLE(
    response.data,
    PUMP_CURVE_STATE_OFFSETS.VIRTUAL_TOKEN_RESERVES,
    8
  );
  const virtualSolReserves = readBigUintLE(
    response.data,
    PUMP_CURVE_STATE_OFFSETS.VIRTUAL_SOL_RESERVES,
    8
  );
  const price =
    virtualSolReserves /
    LAMPORTS_PER_SOL /
    (virtualTokenReserves / 10 ** TOKEN_DECIMALS);
  if (virtualSolReserves === 0 || virtualTokenReserves === 0) {
    console.log(
      "Error: Invalid Token Reserves",
      virtualSolReserves,
      virtualTokenReserves
    );
    return null;
  }
  console.log("price: ", price.toFixed(11));
  return price;
}

// getPumpData("EdhTCqUxXRWQcUd5Fonyz9rapHAB6mABAuVkmPrtpump");
