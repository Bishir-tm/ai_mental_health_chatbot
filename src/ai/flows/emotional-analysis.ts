'use server';

/**
 * @fileOverview This file contains the Genkit flow for emotional analysis.
 *
 * - analyzeEmotion - Analyzes the emotion expressed in a given text.
 * - EmotionAnalysisInput - The input type for the analyzeEmotion function.
 * - EmotionAnalysisOutput - The return type for the analyzeEmotion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmotionAnalysisInputSchema = z.object({
  text: z.string().describe('The text to analyze for emotional content.'),
});
export type EmotionAnalysisInput = z.infer<typeof EmotionAnalysisInputSchema>;

const EmotionAnalysisOutputSchema = z.object({
  emotion: z.string().describe('The primary emotion expressed in the text.'),
  intensity: z
    .string()
    .describe('The intensity of the emotion (e.g., low, medium, high).'),
  sentiment: z
    .string()
    .describe('The overall sentiment of the text (positive, negative, neutral).'),
});
export type EmotionAnalysisOutput = z.infer<typeof EmotionAnalysisOutputSchema>;

export async function analyzeEmotion(input: EmotionAnalysisInput): Promise<EmotionAnalysisOutput> {
  return analyzeEmotionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'emotionAnalysisPrompt',
  input: {schema: EmotionAnalysisInputSchema},
  output: {schema: EmotionAnalysisOutputSchema},
  prompt: `Analyze the following text and determine the emotion, intensity, and sentiment expressed.\n\nText: {{{text}}}\n\nRespond in a JSON format with the emotion, intensity, and sentiment. The intensity can be one of the following values: low, medium, or high. Sentiment can be positive, negative, or neutral.`,
});

const analyzeEmotionFlow = ai.defineFlow(
  {
    name: 'analyzeEmotionFlow',
    inputSchema: EmotionAnalysisInputSchema,
    outputSchema: EmotionAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
