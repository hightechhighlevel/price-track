"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.retrieveEnvVariable = void 0;
exports.readBigUintLE = readBigUintLE;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const retrieveEnvVariable = (variableName, logger) => {
    const variable = process.env[variableName] || "";
    if (!variable) {
        logger.error(`${variableName} is not set`);
        process.exit(1);
    }
    return variable;
};
exports.retrieveEnvVariable = retrieveEnvVariable;
function readBigUintLE(buf, offset, length) {
    switch (length) {
        case 1:
            return buf.readUint8(offset);
        case 2:
            return buf.readUint16LE(offset);
        case 4:
            return buf.readUint32LE(offset);
        case 8:
            return Number(buf.readBigUint64LE(offset));
    }
    throw new Error(`unsupported data size (${length} bytes)`);
}
