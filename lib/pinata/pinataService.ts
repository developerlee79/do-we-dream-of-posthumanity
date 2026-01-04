import { PinataSDK } from "pinata";


export interface PinataFileListResponse {
  files: Array<{
    id: string;
    name: string | null;
    cid: string;
    size: number;
    number_of_files: number;
    mime_type: string;
    group_id: string | null;
    created_at: string;
  }>;
  next_page_token?: string;
}

const pinataGateway = process.env.PINATA_GATEWAY!;

const pinata = new PinataSDK({
  pinataJwt: process.env.PINATA_API_JWT!,
  pinataGateway: pinataGateway,
});

export async function uploadFileToPinata(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string,
  metadata?: Record<string, any>
): Promise<string> {
  const file = new File([fileBuffer.buffer as ArrayBuffer], fileName, { type: contentType });
  
  const result = await pinata.upload.public
  .file(file)
  .name(fileName)
  .keyvalues({
    ...metadata,
    uploadedAt: new Date().toISOString(),
  })
  console.log('Uploaded file:', result);

  return result.cid;
}

export async function uploadImageFromUrlToPinata(
  imageUrl: string,
  fileName: string,
  folderName?: string,
): Promise<string> {
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error(`Failed to fetch image: ${imageResponse.status} ${imageResponse.statusText}`);
  }

  const imageBuffer = await imageResponse.arrayBuffer();
  const contentType = imageResponse.headers.get('content-type') || 'image/png';
  
  return uploadFileToPinata(
    Buffer.from(imageBuffer),
    fileName,
    contentType,
    { folder: folderName || 'default' }
  );
}

export async function getPinataFileList(folder?: string): Promise<PinataFileListResponse> {
  try {
    let query = pinata.files.public.list();
    
    if (folder) {
      query = query.keyvalues({
        folder: folder
      });
    }

    query.order('ASC');
    query.limit(100);
    
    const result = await query;
    return result;
  } catch (error) {
    throw new Error(`Pinata file list failed: ${error}`);
  }
}

export async function getImagesFromFiles(files: PinataFileListResponse): Promise<string[]> {
    try {
        const imageUrls = files.files
            .filter(file => file.mime_type && file.mime_type.startsWith('image/'))
            .map(file => getPinataGatewayUrl(file.cid));
        return imageUrls;
    } catch (error) {
        console.error('Error listing files in IPFS folder:', error);
        return [];
    }
}

export function getPinataGatewayUrl(ipfsHash: string): string {
  return `${pinataGateway}/ipfs/${ipfsHash}`;
}
