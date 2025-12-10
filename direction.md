PDF 
 https://www.berkshirehathaway.com/letters/letters.html 에 있는 모든 pdf 링크를 찾으세요.
requests와 pypdf 라이브러리를 사용하여 이 pdf들을 모두 다운로드하고, buffet_letters_all.pdf 하나의 파일로 병합하는 python 스크립트를 작성해줘

이제 Google GenAI SDK (google.genai) 를 사용하여 RAG 시스템을 구축하자. 아래 단계를 수행하는 함수를 @route.ts를 업데이트 해줘
1. buffet_letters_all.pdf 파일을 업로드한다.
2. Buffett Wisdom Store 라는 이름으로 'File Search Store' 를 생성한다.
3. buffet_letters_all.pdf 파일을 Buffett Wisdom Store에 업로드한다.
4.import가 완료될때까지 대기한다.
5. 완료되면 생성된 'store name' (ID) 를 출력한다.
다음은 자바스트립트 예시 코드야
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({});

async function run() {
  // File name will be visible in citations
  const fileSearchStore = await ai.fileSearchStores.create({
    config: { displayName: 'your-fileSearchStore-name' }
  });

  let operation = await ai.fileSearchStores.uploadToFileSearchStore({
    file: 'file.txt',
    fileSearchStoreName: fileSearchStore.name,
    config: {
      displayName: 'file-name',
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.get({ operation });
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Can you tell me about [insert question]",
    config: {
      tools: [
        {
          fileSearch: {
            fileSearchStoreNames: [fileSearchStore.name]
          }
        }
      ]
    }
  });

  console.log(response.text);
}

run();

