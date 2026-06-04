import dotenv from "dotenv";

dotenv.config();

const emailConfig = {
  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  from: process.env.SMTP_FROM || "DinHaoHoc <noreply@dinhaohoc.com>",
  enabled: !!process.env.SMTP_USER && !!process.env.SMTP_PASS,
};

export default emailConfig;
