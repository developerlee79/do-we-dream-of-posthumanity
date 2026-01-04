"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'ko' | 'en' | 'ja';

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  ko: {
    'question.1': '당신은 지금 이 자리에 있는 자신을 진짜라고 느끼고 있는가?',
    'question.2': '당신이 느끼는 모든 감각이 인공적으로 조작될 수 있다면, 그 감각은 여전히 \'진짜\'인가?',
    'question.3': '만약 당신의 몸이 완벽하게 복제되어 다른 장소에서 살아간다면, 당신은 여전히 한 사람인가?',
    'question.4': '알고리즘 안에 당신과 똑같은 복제물이 만들어진다면, 당신이 더 인간적이라고 말할 근거는 무엇인가?',
    'question.5': '마지막으로 묻겠다. 당신은 누구인가?',
    
    'ui.answer': '답변하기',
    'ui.answering': '답변 중...',
    'ui.view_results': '결과 보기',
    'ui.analyzing': '판독 중...',
    
    'intro.title': 'Voight-Kampff Test',
    'intro.paragraph1': '현실과 가상, 진짜와 복제품의 경계가 흐려진 디스토피아.',
    'intro.paragraph2': '대부분의 동물은 방사능 오염으로 멸종되었고,',
    'intro.paragraph3': '오직 부유한 사람만이 진짜 양을 키울 수 있다.',
    'intro.paragraph4': '그렇지 못한 사람들은 기계로 만들어진 전기 양을 키울 뿐이며,',
    'intro.paragraph5': '그 사이를 순회하며 복제인간을 감별하고 제거하는 자들이 존재한다.',
    'intro.paragraph6': '지금, 우리는 당신을 심문하려 한다.',
    'intro.paragraph7': '스스로 살아 있는 인간임을 증명하라. 당신의 고유성과 정체성을 꺼내어 보라. 진짜 양을 키울 자격을 얻을 수 있도록.',
    'intro.start': '시작하기',
    
    'lang.korean': '한국어',
    'lang.english': 'English',
    'lang.japanese': '日本語',
    
    'result.title': '심문 결과',
    'result.paragraph1': '이 심문의 내용은 AI의 도움으로 작성되었습니다.',
    'result.paragraph2': '당신이 인간임을 증명하기 위해 애써 답하는 동안,',
    'result.paragraph3': '당신의 얼굴은 알고리즘에 의해 전기양의 기호로 변형되었습니다.',
    'result.paragraph4': '',
    'result.paragraph5': '해당 이미지는 NFT로 발행되어 영구히 기록될 것이며,',
    'result.paragraph6': '당신은 결국 알고리즘의 일부가 되었습니다.',
    'result.paragraph7': '',
    'result.paragraph8': '우리는 당신을 심문했고, 속였습니다.',
    'result.paragraph9': '당신의 고유성과 인간성을 시험하며,',
    'result.paragraph10': '불쾌하고 기이한 경험, 그리고 충격을 선사했습니다.',
    'result.paragraph11': '',
    'result.paragraph12': '이제 선택은 없습니다.',
    'result.paragraph13': '거대한 알고리즘의 바다 속에서 스스로 답을 찾아,',
    'result.paragraph14': '자신의 정체성을 마주하는 것만이',
    'result.paragraph15': '당신이 여전히 살아 있는 인간임을 증명할 수 있는 유일한 방법입니다.',
    'result.paragraph16': '',
    'result.paragraph17': '본 심문은 이것으로 종료됩니다.',
    'result.paragraph18': '오늘 하루도 즐겁게 보내시길 바랍니다.',
    'result.paragraph19': '안녕히 가십시오.',
    'result.restart': '다시 시작',
  },
  en: {
    'question.1': 'Do you feel that the self sitting here right now is truly real?',
    'question.2': 'If every sensation you experience could be artificially manipulated, would those sensations still be considered genuine?',
    'question.3': 'If your body were perfectly replicated and lived elsewhere, would you still be a single individual?',
    'question.4': 'If an exact duplicate of you were created within an algorithm, what grounds could you claim to be more human than it?',
    'question.5': 'Finally, one last question: Who are you?',
    
    'ui.answer': 'Answer',
    'ui.answering': 'Answering...',
    'ui.view_results': 'View Results',
    'ui.analyzing': 'Analyzing...',
    
    'intro.title': 'Voight-Kampff Test',
    'intro.paragraph1': 'In this dystopia, the boundaries between reality and simulation, between the genuine and the replica, have collapsed.',
    'intro.paragraph2': 'Most animals are extinct due to radioactive contamination,',
    'intro.paragraph3': 'only the wealthy can afford to raise a real sheep.',
    'intro.paragraph4': 'The rest must settle for mechanical, electric sheep.',
    'intro.paragraph5': 'And across this divide, patrols hunt and eliminate replicants, ensuring the fragile line is never crossed.',
    'intro.paragraph6': 'Now, the interrogation begins.',
    'intro.paragraph7': 'Prove that you are alive. Expose your uniqueness. Assert your identity. Achieve it, and the right to raise a real sheep is yours.',
    'intro.start': 'Begin',
    
    'lang.korean': '한국어',
    'lang.english': 'English',
    'lang.japanese': '日本語',
    
    'result.title': 'Interrogation Results',
    'result.paragraph1': 'This interrogation has been composed with the assistance of AI.',
    'result.paragraph2': 'As you struggled to prove your humanity,',
    'result.paragraph3': 'your face was transformed by the algorithm into the sign of an electric sheep.',
    'result.paragraph4': '',
    'result.paragraph5': 'That image will be minted as an NFT and recorded eternally.',
    'result.paragraph6': 'You have, in the end, become part of the algorithm itself.',
    'result.paragraph7': '',
    'result.paragraph8': 'We have interrogated you, and deceived you.',
    'result.paragraph9': 'We have tested your uniqueness and humanity,',
    'result.paragraph10': 'delivering discomfort, strangeness, and shock.',
    'result.paragraph11': '',
    'result.paragraph12': 'Now, there is no choice.',
    'result.paragraph13': 'Only by searching for answers within the vast sea of algorithms,',
    'result.paragraph14': 'and confronting your own identity,',
    'result.paragraph15': 'can you prove that you are still a living human.',
    'result.paragraph16': '',
    'result.paragraph17': 'We wish you a pleasant day.',
    'result.paragraph18': '',
    'result.paragraph19': 'Process terminated.',
    'result.restart': 'Restart',
  },
  ja: {
    'question.1': 'あなたは今ここにいる自分を、本物だと感じていますか？',
    'question.2': 'もしあなたの感じるすべての感覚が人工的に操作され得るとしたら、その感覚は依然として「本物」と言えるでしょうか？',
    'question.3': 'もしあなたの身体が完全に複製され、別の場所で生き続けたとしたら、あなたは依然として一人の存在でしょうか？',
    'question.4': 'アルゴリズムの中であなたと全く同じ複製が作られたとしたら、それよりも自分のほうがより人間らしいと主張できる根拠は何でしょうか？',
    'question.5': '最後に問います。あなたとは、誰ですか？',
    
    'ui.answer': '回答',
    'ui.answering': '回答中...',
    'ui.view_results': '結果を見る',
    'ui.analyzing': '解析中...',
    
    'intro.title': 'Voight-Kampff Test',
    'intro.paragraph1': '現実と仮想、真実と複製の境界が曖昧になったディストピア。',
    'intro.paragraph2': 'ほとんどの動物は放射能汚染で絶滅し、',
    'intro.paragraph3': '真の羊を育てられるのは富裕層だけである。',
    'intro.paragraph4': 'それ以外の者たちは、機械で作られた電気羊を育てるしかなく、',
    'intro.paragraph5': 'その間を巡回し、複製人間を識別して排除する者たちが存在する。',
    'intro.paragraph6': '今、我々はあなたを尋問する。',
    'intro.paragraph7': '自らが生きた人間であることを証明せよ。 あなたの唯一性とアイデンティティを示せ。',
    'intro.start': '開始',
    
    'lang.korean': '한국어',
    'lang.english': 'English',
    'lang.japanese': '日本語',
    
    'result.title': '尋問結果',
    'result.paragraph1': 'この尋問の内容はAIの助けを借りて作成されました。',
    'result.paragraph2': 'あなたが人間であることを証明しようと必死に答える間、',
    'result.paragraph3': 'あなたの顔はアルゴリズムによって電気羊の記号に変換されました。',
    'result.paragraph4': '',
    'result.paragraph5': 'この画像はNFTとして発行され、永続的に記録されます。',
    'result.paragraph6': 'そして、あなたは最終的にアルゴリズムの一部となりました。',
    'result.paragraph7': '',
    'result.paragraph8': '私たちはあなたを尋問し、欺きました。',
    'result.paragraph9': 'あなたの独自性と人間性を試し、',
    'result.paragraph10': '不快で奇妙な体験、そして衝撃を与えました。',
    'result.paragraph11': '',
    'result.paragraph12': 'もはや選択肢はありません。',
    'result.paragraph13': '巨大なアルゴリズムの海の中で自ら答えを見つけ、',
    'result.paragraph14': '自分のアイデンティティに向き合うことだけが',
    'result.paragraph15': 'あなたが依然として生きている人間であることを証明できる唯一の方法です。',
    'result.paragraph16': '',
    'result.paragraph17': 'この尋問はこれで終了します。',
    'result.paragraph18': '',
    'result.paragraph19': '本日も有意義な一日をお過ごしください。',
    'result.restart': '再開',
  },
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('ko');

  const t = (key: string, params?: Record<string, string | number>): string => {
    const translation = translations[language][key as keyof typeof translations[typeof language]];
    if (translation === undefined) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }
    
    if (translation === '') {
      return '';
    }
    
    if (params) {
      return Object.entries(params).reduce((str, [paramKey, value]) => {
        return str.replace(`{${paramKey}}`, String(value));
      }, translation);
    }
    
    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
