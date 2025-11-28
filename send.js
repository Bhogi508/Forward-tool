import FormData from "form-data";
import formidable from "formidable";
import fs from "fs";

export const config = {
  api: { bodyParser: false }
};

const BOT_TOKEN = "8080551861:AAH9Ami-TMlfi1GLBsHpteNLaC9GVOtoFEs";
const CHAT_ID = "7002002723";

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ msg: "Only POST allowed" });
  }

  const form = formidable({ multiples: false });

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ msg: "Form parse error" });

    const message = fields.message || "No message";

    try {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT_ID, text: message })
      });

      if (files.file) {
        const filePath = files.file[0].filepath;
        const formData = new FormData();

        formData.append("chat_id", CHAT_ID);
        formData.append("document", fs.createReadStream(filePath));

        await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`, {
          method: "POST",
          body: formData
        });
      }

      return res.json({ msg: "Sent to Telegram" });

    } catch (error) {
      console.error(error);
      return res.status(500).json({ msg: "Server Error" });
    }
  });
}