import { NextApiRequest, NextApiResponse } from 'next';
import { uploadImageFromUrlToPinata, getPinataGatewayUrl } from '../../lib/pinata/pinataService';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const { imageUrl } = req.body;
    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    console.log('Uploading image to Pinata:', imageUrl);

    const ipfsHash = await uploadImageFromUrlToPinata(imageUrl, 'futura');
    const permanentUrl = getPinataGatewayUrl(ipfsHash);
    
    console.log('Image uploaded successfully to Pinata:', permanentUrl);
    
    return res.status(200).json({ permanentUrl });

  } catch (error) {
    console.error('Upload API Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}


