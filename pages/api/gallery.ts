import { NextApiRequest, NextApiResponse } from 'next';
import { getImagesFromFiles, getPinataFileList } from '../../lib/pinata/pinataService';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const folderName = 'futura';
    const futuraFiles = await getPinataFileList(folderName);
    const imageUrls = await getImagesFromFiles(futuraFiles);
    return res.status(200).json({ imageUrls: imageUrls.reverse(), files: futuraFiles.files });

  } catch (error) {
    console.error('Gallery API Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}


