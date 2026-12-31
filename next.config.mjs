/** @type {import('next').NextConfig} */

// 장보기 주소에 재배 방식을 더하기 전(작물 · 공간 2칸 주소)의 링크를 새 주소(/kit/작물/방식/공간)로 잇는다.
const OLD_CROPS = ['lettuce', 'tomato', 'herb', 'foliage'];
const SPACES = ['balcony', 'indoor', 'yard'];
const oldLinks = [];
for (const crop of OLD_CROPS) {
  for (const space of SPACES) {
    oldLinks.push({ source: `/kit/${crop}/${space}`, destination: `/kit/${crop}/soil/${space}`, permanent: true });
    oldLinks.push({ source: `/card/${crop}/${space}`, destination: `/card/${crop}/soil/${space}`, permanent: true });
    oldLinks.push({ source: `/card/${crop}/${space}/image`, destination: `/card/${crop}/soil/${space}/image`, permanent: true });
  }
}
// 예전 1단계에 있던 '식물재배기' 작물은 상추 재배기 조합으로 안내한다.
for (const space of SPACES) {
  oldLinks.push({ source: `/kit/grower/${space}`, destination: `/kit/lettuce/grower/${space}`, permanent: true });
  oldLinks.push({ source: `/card/grower/${space}`, destination: `/card/lettuce/grower/${space}`, permanent: true });
  oldLinks.push({ source: `/card/grower/${space}/image`, destination: `/card/lettuce/grower/${space}/image`, permanent: true });
}

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 검색엔진 색인 허용: X-Robots-Tag noindex 를 붙이지 않고, robots.ts 도 전체 허용입니다.
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
  async redirects() {
    return oldLinks;
  },
};

export default nextConfig;
