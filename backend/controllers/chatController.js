const axios = require('axios');
const ChatLog = require('../models/ChatLog');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

const getUserMongoId = async (uid) => {
  const user = await User.findOne({ uid }).select('_id');
  if (!user) throw Object.assign(new Error('User not found.'), { statusCode: 404 });
  return user._id;
};

/**
 * @route  POST /api/v1/chat/message
 * @desc   Send a message, get bot reply, and persist to history
 */
const sendMessage = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { message, sessionId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
    }

    const activeSessionId = sessionId || uuidv4();

    // 1. Fetch messages from the past 24 hours for context
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existingLog = await ChatLog.findOne({
      userId: mongoUserId,
      sessionId: activeSessionId,
    });

    let history = [];
    if (existingLog && existingLog.messages) {
      // Keep only messages within last 24 hours, take last 10 messages for prompt efficiency
      history = existingLog.messages
        .filter((m) => new Date(m.timestamp) >= twentyFourHoursAgo)
        .slice(-10)
        .map((m) => ({
          role: m.role === 'bot' ? 'assistant' : 'user',
          text: m.text,
          mood: m.mood || 'neutral',
        }));
    }

    // Call ML chat service with history
    let botData = {
      response: "I'm here to help. Could you tell me more about how you're feeling?",
      sentiment: 'neutral',
      sentimentScore: 0,
      mood: 'neutral',
      suggestProfessional: false,
    };

    try {
      const mlResponse = await axios.post(`${ML_URL}/chat`, {
        message: message.trim(),
        history,
        userId: req.user.uid,
        sessionId: activeSessionId,
      }, { timeout: 15000 });
      botData = mlResponse.data;
    } catch (mlErr) {
      console.warn('[ChatController] ML service unavailable:', mlErr.message);
    }

    // Find or create session
    const userMessage = {
      role: 'user',
      text: message.trim(),
      timestamp: new Date(),
    };

    const botMessage = {
      role: 'bot',
      text: botData.response,
      sentiment: botData.sentiment,
      sentimentScore: botData.sentimentScore,
      mood: botData.mood,
      suggestProfessional: botData.suggestProfessional,
      timestamp: new Date(),
    };

    const chatLog = await ChatLog.findOneAndUpdate(
      { userId: mongoUserId, sessionId: activeSessionId },
      {
        $push: { messages: { $each: [userMessage, botMessage] } },
        $inc: { messageCount: 2 },
        $set: {
          sessionMood: botData.mood,
          sessionSentimentAvg: botData.sentimentScore,
        },
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      sessionId: activeSessionId,
      botMessage: botData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  GET /api/v1/chat/sessions
 * @desc   Get user's chat session list (last 10)
 */
const getSessions = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);

    const sessions = await ChatLog.find({ userId: mongoUserId })
      .sort({ updatedAt: -1 })
      .limit(10)
      .select('sessionId messageCount sessionMood updatedAt createdAt');

    res.status(200).json({ success: true, sessions });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  GET /api/v1/chat/session/:sessionId
 * @desc   Get full message history for a session
 */
const getSession = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);

    const session = await ChatLog.findOne({
      userId: mongoUserId,
      sessionId: req.params.sessionId,
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    res.status(200).json({ success: true, session });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  GET /api/v1/chat/recent
 * @desc   Get the latest active session with messages from past 24 hours
 */
const getRecentChat = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const session = await ChatLog.findOne({
      userId: mongoUserId,
      updatedAt: { $gte: twentyFourHoursAgo },
    }).sort({ updatedAt: -1 });

    if (!session) {
      return res.status(200).json({ success: true, messages: [], sessionId: null });
    }

    // Filter messages to only those within last 24h
    const recentMessages = session.messages.filter(
      (m) => new Date(m.timestamp) >= twentyFourHoursAgo
    );

    res.status(200).json({
      success: true,
      sessionId: session.sessionId,
      messages: recentMessages,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  DELETE /api/v1/chat/session/:sessionId
 * @desc   Delete a chat session
 */
const deleteSession = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);

    await ChatLog.findOneAndDelete({
      userId: mongoUserId,
      sessionId: req.params.sessionId,
    });

    res.status(200).json({ success: true, message: 'Session deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendMessage, getSessions, getSession, deleteSession, getRecentChat };
