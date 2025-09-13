// export const convertUrlToFile = async (url: string) => {
//     const response = await fetch(url);
//     const data = await response.blob();
//     const extend = url.split('.').pop();
//     const fileName = url.split('/').pop();
//     const meta = { type: `image/${extend}` };
    
//     return new File([data], fileName as string, meta);
// }

// export const convertUrlsToFile = async (urls: string[]) => {
//     const files: File[] = [];
//     for (const url of urls) {
//         const file = await convertUrlToFile(url);
//         files.push(file);
//     }
//     return files;
// }

export const convertUrlToFile = async (url: string) => {
  const response = await fetch(url);
  const data = await response.blob();
  let extend = url.split('.').pop() || 'png';
  // 확장자가 image가 아니면 디폴트로 png 처리
  if (!['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(extend.toLowerCase())) {
    extend = 'png';
  }
  let fileName = url.split('/').pop() || `image.${extend}`;
  // fetch 결과의 MIME 타입이 있을 때 우선 반영
  const meta = { type: data.type || `image/${extend}` };

  return new File([data], fileName, meta);
};

export const convertUrlsToFile = async (urls: string[]) => {
  const files: File[] = [];
  for (const url of urls) {
    try {
      const file = await convertUrlToFile(url);
      files.push(file);
    } catch (err) {
      console.error(`${url}: 파일 변환 실패`, err);
    }
  }
  return files;
};