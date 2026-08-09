import Chat from '../models/Chat.js';
import Profile from '../models/Profile.js';
import Plan from '../models/Plan.js';
import { generateChatResponse } from '../services/aiService.js';
import HttpError from '../utils/httpError.js';

export const getChatHistory = async (req, res, next) => {
  try {
    let chat = await Chat.findOne({ user: req.user._id });
    
    // If no chat history exists, return an empty array of messages
    if (!chat) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    res.status(200).json({
      success: true,
      data: chat.messages,
    });
  } catch (err) {
    next(err);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message) {
      throw new HttpError('Message is required', 400);
    }

    // 1. Fetch user profile and plan for context
    const profile = await Profile.findOne({ user: req.user._id }).populate('user', 'name');
    if (!profile) {
      throw new HttpError('Profile not found. Please complete onboarding first.', 400);
    }

    const plan = await Plan.findOne({ user: req.user._id });

    // 2. Fetch or create chat history
    let chat = await Chat.findOne({ user: req.user._id });
    if (!chat) {
      chat = new Chat({ user: req.user._id, messages: [] });
    }

    // 3. Generate AI response
    const aiResponseText = await generateChatResponse(
      profile,
      plan,
      chat.messages, // Pass existing history
      message
    );

    // 4. Append both messages to the chat history and save
    chat.messages.push({ role: 'user', content: message });
    chat.messages.push({ role: 'model', content: aiResponseText });
    
    await chat.save();

    res.status(200).json({
      success: true,
      data: chat.messages,
    });
  } catch (err) {
    next(err);
  }
};
