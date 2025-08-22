// app/api/chat/route.ts
import OpenAI from 'openai';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { NextResponse } from 'next/server';

// Initialize the OpenAI client with the API key from environment variables
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { messages } = await req.json() as { messages: ChatCompletionMessageParam[] };

    // Validate that messages are present and are an array
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format.' }, { status: 400 });
    }

    // Call the OpenAI API to create a chat completion
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: messages,
    });

    // Extract the bot's reply from the response
    const reply = response.choices[0]?.message?.content;

    if (!reply) {
      return NextResponse.json({ error: 'No reply received from the model.' }, { status: 500 });
    }

    // Return the bot's reply as a JSON response
    return NextResponse.json({ reply }, { status: 200 });
  } catch (error: any) {
    console.error('OpenAI API Error:', error);
    // Return a more user-friendly error message
    return NextResponse.json(
      { error: 'Failed to get a response from the AI. Please try again later.' },
      { status: 500 }
    );
  }
}