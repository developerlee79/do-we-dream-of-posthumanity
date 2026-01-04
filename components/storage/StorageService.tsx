export async function uploadFuturaImage(imageUrl: string): Promise<string> {
  try {
    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ imageUrl }),
    });

    if (!response.ok) {
      throw new Error('Failed to upload image to the server.');
    }

    const data = await response.json();
    return data.permanentUrl;
  } catch (error) {
    console.error('Error in uploadImageFromUrl:', error);
    throw error;
  }
}
