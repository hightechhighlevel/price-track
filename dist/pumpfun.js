"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPumpDataAndSubscribe = getPumpDataAndSubscribe;
exports.getPumpData = getPumpData;
const web3_js_1 = require("@solana/web3.js");
const constants_1 = require("./constants");
const utils_1 = require("./utils");
const constants_2 = require("./constants");
const connection = new web3_js_1.Connection(constants_2.RPC_ENDPOINT, {
    wsEndpoint: constants_2.RPC_WEBSOCKET_ENDPOINT,
});
async function getPumpDataAndSubscribe(mintAddress) {
    const mint = new web3_js_1.PublicKey(mintAddress);
    const mint_account = mint.toBuffer();
    const [bondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("bonding-curve"), mint_account], constants_1.PUMP_FUN_PROGRAM);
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
    const virtualTokenReserves = (0, utils_1.readBigUintLE)(response.data, PUMP_CURVE_STATE_OFFSETS.VIRTUAL_TOKEN_RESERVES, 8);
    const virtualSolReserves = (0, utils_1.readBigUintLE)(response.data, PUMP_CURVE_STATE_OFFSETS.VIRTUAL_SOL_RESERVES, 8);
    const price = virtualSolReserves /
        web3_js_1.LAMPORTS_PER_SOL /
        (virtualTokenReserves / 10 ** constants_1.TOKEN_DECIMALS);
    if (virtualSolReserves === 0 || virtualTokenReserves === 0) {
        console.log("Error: Invalid Token Reserves");
        return null;
    }
    console.log("price: ", price.toFixed(11));
    connection.onAccountChange(bondingCurve, async () => {
        const response = await connection.getAccountInfo(bondingCurve);
        if (response) {
            const virtualTokenReserves = (0, utils_1.readBigUintLE)(response.data, PUMP_CURVE_STATE_OFFSETS.VIRTUAL_TOKEN_RESERVES, 8);
            const virtualSolReserves = (0, utils_1.readBigUintLE)(response.data, PUMP_CURVE_STATE_OFFSETS.VIRTUAL_SOL_RESERVES, 8);
            const price = virtualSolReserves /
                web3_js_1.LAMPORTS_PER_SOL /
                (virtualTokenReserves / 10 ** constants_1.TOKEN_DECIMALS);
            console.log("Price Changed: ", price.toFixed(11));
        }
        else {
            console.error("Error: Invalid Bonding Curve or Network Error");
        }
    }, constants_2.COMMITMENT_LEVEL);
    return price;
}
async function getPumpData(mintAddress) {
    const mint = new web3_js_1.PublicKey(mintAddress);
    const mint_account = mint.toBuffer();
    const [bondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("bonding-curve"), mint_account], constants_1.PUMP_FUN_PROGRAM);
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
    const virtualTokenReserves = (0, utils_1.readBigUintLE)(response.data, PUMP_CURVE_STATE_OFFSETS.VIRTUAL_TOKEN_RESERVES, 8);
    const virtualSolReserves = (0, utils_1.readBigUintLE)(response.data, PUMP_CURVE_STATE_OFFSETS.VIRTUAL_SOL_RESERVES, 8);
    const price = virtualSolReserves /
        web3_js_1.LAMPORTS_PER_SOL /
        (virtualTokenReserves / 10 ** constants_1.TOKEN_DECIMALS);
    if (virtualSolReserves === 0 || virtualTokenReserves === 0) {
        console.log("Error: Invalid Token Reserves", virtualSolReserves, virtualTokenReserves);
        return null;
    }
    console.log("price: ", price.toFixed(11));
    return price;
}
