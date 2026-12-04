import {Bot} from "grammy";
import {mongoose} from "mongoose";
import { Reminder } from "../models/reminder.js";
import { startReminderWorker } from "../worker/reminderWorker.js";

const bot = new Bot(process.env.BOT_TOKEN);

bot.command("start", (ctx) => ctx.reply("Hey I'm OnIt."));

bot.command("remind", async (ctx) => {
    const [minutesText, ...words] = ctx.match.trim().split(/\s+/);
    const minutes = Number(minutesText);
    const note = words.join(" ");
    
    if (!(minutes > 0 && minutes <= 10080) || !note){
        await ctx.reply("Use it like this: /remind 5 proofread the report")
        return;
    }
    await Reminder.create({
        chatId: ctx.chat.id,
        sendAt : new Date(Date.now() + minutes * 60_000),
        note,
    });


    await ctx.reply(`Okay, in ${minutes} min: ${note}`);
});
bot.command("list", async (ctx) =>{
    const reminders = await Reminder.find({
        chatId : ctx.chat.id,
        status : "pending",
    }).sort({sendAt : 1});

    if (reminders.length === 0){
        await ctx.reply("Nothing pending.");
        return
    }

    const lines = reminders.map((reminder, index) =>{
        const time = reminder.sendAt.toLocaleString("en-US", {
            timeZone : "America/Chicago",
        });
        return (`${index + 1}. ${reminder.note} (${time})`);
    });

    await ctx.reply(lines.join("\n"));
});

bot.on("message:text", (ctx) => ctx.reply(`You said ${ctx.message.text}`));
bot.catch((err) => console.error(err));

await mongoose.connect(process.env.MONGODB_URI);
console.log("Connected to MongoDB");
startReminderWorker(bot);

bot.start();
console.log("OnIt is running.....");