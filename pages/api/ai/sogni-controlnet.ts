import { NextApiRequest, NextApiResponse } from 'next';
import { generateWithControlNet } from '../../../lib/sogni/generator';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { 
      prompt, 
      negativePrompt, 
      stylePrompt, 
      startImage, 
      controlNetType = 'lineart',
      count = 1 
    } = req.body;

    if (!prompt || !startImage) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const response = await fetch(startImage);
    const startingImageBlob = await response.blob();

    const result = await generateWithControlNet(
      prompt,
      startingImageBlob,
      controlNetType,
      count,
      negativePrompt,
      stylePrompt
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error('ControlNet API Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
