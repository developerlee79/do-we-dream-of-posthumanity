# Do We Dream of Posthumanity

Do We Dream of Posthumanity is an AI Voice-Visual art project inspired by Philip K. Dick's novel, *Do Androids Dream of Electric Sheep?*

## TOC

- [Concept](#concept)
- [Exhibition](#exhibition)
- [Technical Overview](#technical-overview)
- [Getting Started](#getting-started)

## Concept

<img alt="interrogation" src="https://github.com/user-attachments/assets/f6551ea6-a222-4c5b-8ae1-b57a32178877" />

In this program, the participant becomes the subject of an interrogation, required to prove that they are a human being with a unique sense of self.

The questions explore science-fictional and philosophical themes such as sensation, memory, the body, replication, humanity, and identity. 

Those deemed genuine earn the right to care for a living sheep—while replicas are eliminated.

However, as the participant considers their answers, their face captured by the camera and their vocal characteristics are transformed by AI. They are recomposed into symbols of an *electric sheep*, and the resulting image is minted as an NFT.

It's a moment in which the attempt to prove one's humanity ends instead in becoming part of an *algorithm*, delivering a shock of disorientation and discomfort.

Through this process, the participant experiences the blurred boundaries between reality and simulation, the original and the replica.

They come to realize that authenticity is not something that can be granted by simply responding to someone else's questions.

The proof of being alive is something one must seek on their own.

## Exhibition

![opensea image](https://opensea.io/collection/do-we-dream-of-posthumanity/opengraph-image)

This project was exhibited at the Art&Tech conference, [FuturaCanvas](https://www.futuracanvas.com) 2025. A total of 68 participants answered the questions, and the results were minted as an NFT collection, [Do We Dream of Posthumanity](https://opensea.io/collection/do-we-dream-of-posthumanity).

## Technical Overview

### Tech Stack

![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![NextJS](https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![NodeJS](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![SOGNI AI](https://img.shields.io/badge/Sogni_AI-f294ff?style=for-the-badge)
![Pinata](https://img.shields.io/badge/Pinata-ffff03?style=for-the-badge&labelColor=black)

### Architecture

```mermaid
graph TD
    classDef input fill:#FFF9C4,stroke:#FBC02D,stroke-width:2px,color:#333;
    classDef process fill:#1E88E5,stroke:#0D47A1,stroke-width:2px,color:white;
    classDef storage fill:#4DB6AC,stroke:#00695C,stroke-width:2px,color:white;
    classDef special fill:#AB47BC,stroke:#4A148C,stroke-width:2px,color:white,stroke-dasharray: 5 5;

    subgraph User_Interaction ["Interrogation Phase (Repeat x5)"]
        direction TB
        Mic(User Voice) -->|Audio Input| AudioEngine[Feature Extraction]
        Cam(User Face) -->|Base Image| GenAI_Step[Generative AI]
        
        AudioEngine -->|Pitch, Volume, Jitter..| PromptMap[Prompt Mapping]
        PromptMap -->|Dynamic Prompts| GenAI_Step
        GenAI_Step -->|Visual Feedback| Screen(Display on Screen)
    end

    subgraph Synthesis ["Final Metamorphosis"]
        ControlNet{{Reference Image}} -->|Structure Guide| FinalGen[Final Posthuman Art Generation]
        PromptMap -.->|Accumulated Prompts| FinalGen
        Cam -.->|Original Identity| FinalGen
    end

    FinalGen -->|Image Upload| IPFS((IPFS Storage))

    class Mic,Cam,Screen input;
    class AudioEngine,PromptMap,GenAI_Step,FinalGen process;
    class IPFS storage;
    class ControlNet special;
```

## Getting Started

Follow these steps to set up and run the project locally.

### Installation

```bash
git clone https://github.com/developerlee79/do-we-dream-of-posthumanity
cd do-we-dream-of-posthumanity
npm install
```

### Configuration

Create a `.env` file in the root directory of the project. Copy the variables below and fill in the values with your specific API keys and settings.

You can obtain the required keys from the following providers:

- **Sogni AI**: Sign up for an account at [official website](https://app.sogni.ai/create) and refer to the [API Documentation](https://sdk-docs.sogni.ai) for integration details.
- **Pinata**: Generate your keys at the [Pinata Developer Dashboard](https://app.pinata.cloud/developers/api-keys).

```env
# SOGNI AI
SOGNI_APP_ID=
SOGNI_USERNAME=
SOGNI_PASSWORD=

# Pinata
PINATA_API_KEY=
PINATA_API_SECRET=
PINATA_API_JWT=
PINATA_GATEWAY=
```

### Running the App

Start the development server and open [localhost:3000](http://localhost:3000) with your browser to view the project.

```bash
npm run dev
```
