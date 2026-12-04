import {Reminder} from "../models/reminder.js";

export function startReminderWorker(bot) {
    setInterval(async () =>{
        try {
            const dueReminders = await Reminder.find({
                status : "pending",
                sendAt : {$lte : new Date()},
            });

            for (const reminder of dueReminders){
                await bot.api.sendMessage(reminder.chatId, "Checking in how is it going?");
                reminder.status = "sent";
                await reminder.save();
            }

        } catch (err){
            console.log(err);
        }

    }, 10_000);
}