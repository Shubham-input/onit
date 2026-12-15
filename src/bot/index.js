import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);


import {Bot} from "grammy";
import {mongoose} from "mongoose";
import { startReminderWorker } from "../worker/reminderWorker.js";
import {createReminder, listReminders, cancelReminder} from "../actions/reminders.js"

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
    await createReminder(ctx.chat.id, minutes, note);


    await ctx.reply(`Okay, in ${minutes} min: ${note}`);
});

bot.command("list", async (ctx) =>{
    const reminders = await listReminders(ctx.chat.id)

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

bot.command("cancel", async(ctx) =>{
    const cancelled = await cancelReminder(ctx.chat.id, Number(ctx.match));
    
    await ctx.reply(
        cancelled? `Cancelled :${cancelled.note}` : "Use /list then /cancel <number>"
    )
});

bot.on("message:text", (ctx) => ctx.reply(`You said ${ctx.message.text}`));
bot.catch((err) => console.error(err));

await mongoose.connect(process.env.MONGODB_URI);
console.log("Connected to MongoDB");
startReminderWorker(bot);

bot.start();
console.log("OnIt is running.....");