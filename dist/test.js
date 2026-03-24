"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const raydium_sdk_1 = require("@raydium-io/raydium-sdk");
const web3_js_1 = require("@solana/web3.js");
const constants_1 = require("./constants");
const axios_1 = __importDefault(require("axios"));
const pumpfun_1 = require("./pumpfun");
const solanaConnection = new web3_js_1.Connection(constants_1.RPC_ENDPOINT, {
    wsEndpoint: constants_1.RPC_WEBSOCKET_ENDPOINT,
});
async function getPricefromCA(address) {
    const pubKey = new web3_js_1.PublicKey(address);
    const raydiumRes = await axios_1.default.get(`https://api-v3.raydium.io/pools/info/mint?mint1=${pubKey.toBase58()}&mint2=So11111111111111111111111111111111111111112&poolType=all&poolSortField=default&sortType=desc&pageSize=1&page=1`);
    if (raydiumRes == null || raydiumRes.data.data.data.length < 1) {
        console.log("Not exist in Raydium, Finding in Pump.fun");
        await (0, pumpfun_1.getPumpData)(address);
        return -1;
    }
    const price = raydiumRes.data.data.data[0].mintAmountA /
        raydiumRes.data.data.data[0].mintAmountB;
    console.log("TokenPrice: ", price.toFixed(11));
    return price;
}
async function getPricefromCAAndSubscribe(address) {
    const pubKey = new web3_js_1.PublicKey(address);
    const raydiumRes = await axios_1.default.get(`https://api-v3.raydium.io/pools/info/mint?mint1=${pubKey.toBase58()}&mint2=So11111111111111111111111111111111111111112&poolType=all&poolSortField=default&sortType=desc&pageSize=1&page=1`);
    if (raydiumRes == null || raydiumRes.data.data.data.length < 1) {
        console.log("Not exist in Raydium, Finding in Pump.fun");
        await (0, pumpfun_1.getPumpDataAndSubscribe)(address);
        return -1;
    }
    const dexId = raydiumRes.data.data.data[0].id;
    console.log("Pool Address: ", dexId);
    const price = raydiumRes.data.data.data[0].mintAmountA /
        raydiumRes.data.data.data[0].mintAmountB;
    const accountResp = await solanaConnection.getAccountInfo(new web3_js_1.PublicKey(dexId), constants_1.COMMITMENT_LEVEL);
    if (accountResp) {
        const pullData = raydium_sdk_1.LIQUIDITY_STATE_LAYOUT_V4.decode(accountResp.data);
        solanaConnection.onAccountChange(new web3_js_1.PublicKey(pullData.quoteVault.toString()), async (data) => {
            const quoteAccountRes = await solanaConnection.getTokenAccountBalance(new web3_js_1.PublicKey(pullData.quoteVault.toString()), constants_1.COMMITMENT_LEVEL);
            const baseAccountRes = await solanaConnection.getTokenAccountBalance(new web3_js_1.PublicKey(pullData.baseVault.toString()), constants_1.COMMITMENT_LEVEL);
            if (baseAccountRes && quoteAccountRes) {
                console.log("Changed Price: ", baseAccountRes.value.uiAmount && quoteAccountRes.value.uiAmount
                    ? (baseAccountRes.value.uiAmount / quoteAccountRes.value.uiAmount).toFixed(11)
                    : null);
            }
        }, constants_1.COMMITMENT_LEVEL);
    }
    else {
        console.error("Error: Not valid pool address");
    }
    console.log("TokenPrice: ", price.toFixed(11));
    return price;
}
getPricefromCAAndSubscribe("EdhTCqUxXRWQcUd5Fonyz9rapHAB6mABAuVkmPrtpump");
