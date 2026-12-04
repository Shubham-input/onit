import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema({
    chatId : {type: Number, required : true},
    sendAt : {type: Date, required : true},
    status: { type: String, default: "pending" },
});

export const Reminder = mongoose.model("Reminder", reminderSchema);