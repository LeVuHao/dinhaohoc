import crypto from "crypto";
import config from "../config/index.js";

function createVNPayUrl(amount, orderId, orderInfo, returnUrl) {
  const vnp_TmnCode = config.vnpay.tmnCode;
  const vnp_HashSecret = config.vnpay.hashSecret;
  const vnp_Url = config.vnpay.url;

  if (!vnp_TmnCode || !vnp_HashSecret || !vnp_Url) {
    const err = new Error("VNPay chưa được cấu hình");
    err.statusCode = 503;
    throw err;
  }

  const vnp_Version = "2.1.0";
  const vnp_Command = "pay";
  const vnp_CurrCode = "VND";
  const vnp_Locale = "vn";
  const vnp_OrderType = "250000";

  const vnp_Params = {
    vnp_Version,
    vnp_Command,
    vnp_TmnCode,
    vnp_CurrCode,
    vnp_Locale,
    vnp_OrderType,
    vnp_Amount: Math.round(amount) * 100,
    vnp_OrderId: orderId,
    vnp_OrderInfo: orderInfo,
    vnp_ReturnUrl: returnUrl,
    vnp_CreateDate: new Date()
      .toISOString()
      .replace(/[-:T]/g, "")
      .split(".")[0],
    vnp_IpAddr: "127.0.0.1",
  };

  const sortedParams = Object.keys(vnp_Params)
    .sort()
    .reduce((acc, key) => ({ ...acc, [key]: vnp_Params[key] }), {});

  const signData = Object.entries(sortedParams)
    .map(([k, v]) => `${k}=${v}`)
    .join("&");

  const vnp_SecureHash = crypto
    .createHmac("sha512", vnp_HashSecret)
    .update(signData)
    .digest("hex");

  const url = new URL(vnp_Url);
  Object.entries(sortedParams).forEach(([k, v]) => {
    url.searchParams.append(k, v);
  });
  url.searchParams.append("vnp_SecureHash", vnp_SecureHash);

  return url.toString();
}

function verifyVNPayReturn(query) {
  const { vnp_SecureHashType, vnp_SecureHash, ...vnp_Params } = query;

  const sortedParams = Object.keys(vnp_Params)
    .filter((k) => k.startsWith("vnp_"))
    .sort()
    .reduce((acc, key) => ({ ...acc, [key]: vnp_Params[key] }), {});

  const signData = Object.entries(sortedParams)
    .map(([k, v]) => `${k}=${v}`)
    .join("&");

  const computedHash = crypto
    .createHmac("sha512", config.vnpay.hashSecret)
    .update(signData)
    .digest("hex");

  if (computedHash !== vnp_SecureHash) {
    return { valid: false, message: "Sai chữ ký VNPay" };
  }

  return {
    valid: true,
    code: vnp_Params.vnp_ResponseCode,
    transactionId: vnp_Params.vnp_TransactionNo,
    orderId: vnp_Params.vnp_OrderId,
    amount: vnp_Params.vnp_Amount,
    message: vnp_Params.vnp_Message,
  };
}

export { createVNPayUrl, verifyVNPayReturn };
