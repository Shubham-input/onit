import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema({
    chatId : {type: Number, required : true},
    sendAt : {type: Date, required : true},
    status: { type: String, default: "pending" },
    note: {type: String, default: "Check In"},
});

export const Reminder = mongoose.model("Reminder", reminderSchema);