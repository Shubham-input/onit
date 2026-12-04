import {Bot} from "grammy";
import {mongoose} from "mongoose";
import { Reminder } from "../models/reminder.js";
import { startReminderWorker } from "../worker/reminderWorker.js";

const bot = new Bot(process.env.BOT_TOKEN);

bot.command("start", (ctx) => ctx.reply("Hey I'm OnIt."));

bot.command("remind", async (ctx) => {
    await Reminder.create({
        chatId: ctx.chat.id,
        sendAt : new Date(Date.now() + 60_000),
    });

    await ctx.reply("Saved your reminder.");
});
bot.on("message:text", (ctx) => ctx.reply(`You said ${ctx.message.text}`));
bot.catch((err) => console.error(err));

await mongoose.connect(process.env.MONGODB_URI);
console.log("Connected to MongoDB");
startReminderWorker(bot);

bot.start();
console.log("OnIt is running.....");