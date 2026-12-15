import { Reminder } from "../models/reminder.js";

export async function createReminder(chatId, minutes, note){
    const sendAt = new Date(Date.now() + minutes * 60_000);
    return Reminder.create({chatId, sendAt, note});
}
export async function listReminders(chatId){
    return Reminder.find({chatId , status : "pending" }).sort({sendAt: 1});
}
export async function cancelReminder(chatId, number){
    const reminders = await listReminders(chatId);
    const reminder = reminders[number -1];
    if(!reminder) return null;
    reminder.status = "cancelled";
    await reminder.save();
    return reminder;
}