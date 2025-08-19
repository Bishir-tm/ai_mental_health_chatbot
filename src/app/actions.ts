'use server';

import { assessRisk } from '@/ai/flows/risk-assessment';
import { therapeuticResponse } from '@/ai/flows/therapeutic-response';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export async function getAiResponse(chatHistory: Message[]) {
  const userMessages = chatHistory.filter((msg) => msg.role === 'user');
  const latestUserMessage = userMessages[userMessages.length - 1];

  if (!latestUserMessage) {
    return { error: 'No user message found.' };
  }

  const userInput = latestUserMessage.content;
  const userHistory = userMessages
    .slice(0, -1)
    .map((msg) => `User: ${msg.content}`)
    .join('\n');

  try {
    const riskAssessment = await assessRisk({ userInput });

    if (riskAssessment.isHighRisk && riskAssessment.response) {
      return { response: riskAssessment.response, crisis: true };
    } else {
      const therapeuticResponseResult = await therapeuticResponse({
        userInput,
        userHistory,
      });
      return { response: therapeuticResponseResult.response, crisis: false };
    }
  } catch (error) {
    console.error('Error getting AI response:', error);
    return { error: 'An error occurred while processing your request. Please try again.' };
  }
}
