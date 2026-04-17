import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { ReactElement } from 'react';
import {
  getDefaultCopy,
  getDefaultDescription,
} from '@/src/lib/web/site-metadata';

const copy = getDefaultCopy();
const tagline = getDefaultDescription();
const supportCopy = '버리고, 주워가고, 다시 시작하는 공개 아이디어 보드';

const iconSrcPromise = readFile(join(process.cwd(), 'app/icon.png'), 'base64').then(
  (iconData) => `data:image/png;base64,${iconData}`,
);
const fontsPromise = Promise.all([
  readFile(join(process.cwd(), 'app/fonts/Pretendard-Regular.subset.woff')),
  readFile(join(process.cwd(), 'app/fonts/Pretendard-SemiBold.subset.woff')),
  readFile(join(process.cwd(), 'app/fonts/Pretendard-Bold.subset.woff')),
  readFile(join(process.cwd(), 'app/fonts/Pretendard-Black.subset.woff')),
]).then(([regular, semiBold, bold, black]) => [
  {
    name: 'Pretendard',
    data: regular,
    weight: 400 as const,
    style: 'normal' as const,
  },
  {
    name: 'Pretendard',
    data: semiBold,
    weight: 600 as const,
    style: 'normal' as const,
  },
  {
    name: 'Pretendard',
    data: bold,
    weight: 700 as const,
    style: 'normal' as const,
  },
  {
    name: 'Pretendard',
    data: black,
    weight: 900 as const,
    style: 'normal' as const,
  },
]);
const lineIconSrcPromise = readFile(
  join(process.cwd(), 'app/line-icon.png'),
  'base64',
).then((iconData) => `data:image/png;base64,${iconData}`);

export const openGraphSize = {
  width: 1200,
  height: 630,
};

export const openGraphContentType = 'image/png';

export function getOpenGraphAlt(title?: string) {
  return title ? `${title} | Idea Bin` : copy;
}

async function createImageResponse(element: ReactElement) {
  const fonts = await fontsPromise;

  return new ImageResponse(element, {
    ...openGraphSize,
    fonts,
  });
}

export async function createDetailOpenGraphImage({
  title,
  description,
  contentPaddingLeft = 78,
}: {
  title: string;
  description: string;
  contentPaddingLeft?: number;
}) {
  const iconSrc = await iconSrcPromise;
  const lineIconSrc = await lineIconSrcPromise;

  return createImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          padding: '72px',
          background: 'linear-gradient(180deg, #f8fafc 0%, #eef2f6 100%)',
          color: '#111827',
          fontFamily: 'Pretendard',
        }}
      >
        <img
          src={lineIconSrc}
          width={980}
          height={980}
          alt=""
          style={{
            position: 'absolute',
            left: '-300px',
            top: '-176px',
            display: 'flex',
            opacity: 0.09,
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background:
              'radial-gradient(circle at 16% 22%, rgba(120, 190, 160, 0.2) 0%, rgba(120, 190, 160, 0) 44%)',
          }}
        />

        <div
          style={{
            display: 'flex',
            position: 'relative',
            width: '100%',
            height: '100%',
            flexDirection: 'column',
            justifyContent: 'space-between',
            paddingLeft: `${contentPaddingLeft}px`,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              maxWidth: '700px',
              gap: description ? '20px' : '0px',
              marginTop: '28px',
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: '72px',
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: '-0.06em',
                maxWidth: '860px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </div>

            {description ? (
              <div
                style={{
                  display: 'flex',
                  fontSize: '30px',
                  fontWeight: 600,
                  lineHeight: 1.38,
                  color: '#6b7280',
                  maxWidth: '860px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {description}
              </div>
            ) : null}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'flex-end',
              gap: '14px',
              fontSize: '24px',
              fontWeight: 700,
              color: '#6b7280',
              whiteSpace: 'nowrap',
              textShadow: '0 2px 10px rgba(255, 255, 255, 0.9)',
            }}
          >
            <span>{copy}</span>
            <img
              src={iconSrc}
              width={34}
              height={34}
              alt="Idea Bin icon"
              style={{
                display: 'flex',
              }}
            />
          </div>
        </div>
      </div>
    ),
  );
}

export async function createHomeOpenGraphImage() {
  const iconSrc = await iconSrcPromise;

  return createImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          padding: '54px',
          gap: '34px',
          background:
            'linear-gradient(180deg, rgb(247, 250, 252) 0%, rgb(238, 243, 248) 100%)',
          color: '#111827',
          fontFamily: 'Pretendard',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background:
              'radial-gradient(circle at 22% 20%, rgba(125, 155, 220, 0.18) 0%, rgba(125, 155, 220, 0) 32%), radial-gradient(circle at 38% 78%, rgba(120, 190, 160, 0.18) 0%, rgba(120, 190, 160, 0) 28%)',
          }}
        />

        <div
          style={{
            display: 'flex',
            position: 'relative',
            width: '56%',
            height: '100%',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              alignSelf: 'flex-start',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '999px',
              border: '1px solid rgba(148, 163, 184, 0.28)',
              background: 'rgba(255, 255, 255, 0.72)',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.04)',
            }}
          >
            <img
              src={iconSrc}
              width={26}
              height={26}
              alt="Idea Bin icon"
              style={{
                display: 'flex',
              }}
            />
            <span
              style={{
                display: 'flex',
                fontSize: '18px',
                fontWeight: 700,
                color: '#334155',
                whiteSpace: 'nowrap',
              }}
            >
              PUBLIC IDEA BOARD
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
              marginTop: '12px',
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: '100px',
                fontWeight: 900,
                letterSpacing: '-0.075em',
                lineHeight: 0.92,
              }}
            >
              Idea Bin
            </div>

            <div
              style={{
                display: 'flex',
                maxWidth: '560px',
                fontSize: '34px',
                fontWeight: 600,
                lineHeight: 1.22,
                letterSpacing: '-0.04em',
                color: '#334155',
              }}
            >
              {tagline}
            </div>

            <div
              style={{
                display: 'flex',
                maxWidth: '560px',
                fontSize: '23px',
                fontWeight: 600,
                lineHeight: 1.35,
                color: '#64748b',
              }}
            >
              {supportCopy}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            {['익명', '공개 피드', '주워가기'].map((label) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '42px',
                  padding: '0 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(148, 163, 184, 0.28)',
                  background: 'rgba(255, 255, 255, 0.7)',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: '#475569',
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            position: 'relative',
            width: '44%',
            height: '100%',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              width: '100%',
              height: '100%',
              flexDirection: 'column',
              gap: '18px',
              padding: '22px',
              borderRadius: '34px',
              border: '1px solid rgba(226, 232, 240, 0.95)',
              background: 'rgba(255, 255, 255, 0.94)',
              boxShadow: '0 24px 56px rgba(15, 23, 42, 0.08)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#111827',
                }}
              >
                아이디어
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '40px',
                  padding: '0 16px',
                  borderRadius: '999px',
                  background: '#111827',
                  color: '#ffffff',
                  fontSize: '16px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                + 버리기
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: '50px',
                padding: '0 18px',
                borderRadius: '16px',
                border: '1px solid rgba(226, 232, 240, 1)',
                background: '#ffffff',
                color: '#94a3b8',
                fontSize: '16px',
                fontWeight: 600,
              }}
            >
              <span>제목, 설명, 메모, 버리는 이유</span>
              <span>⌕</span>
            </div>

            {[
              {
                index: '#14',
                title: '버려진 레시피 교환소',
                preview: '냉장고 재료로 다시 조합하는 커뮤니티 실험',
                metrics: ['조회 26', '좋아요 5', '주워가기 8'],
                time: '오전 11:20',
              },
              {
                index: '#09',
                title: '퇴근 후 20분 취미 추천기',
                preview: '남는 시간을 취향 기반으로 다시 조립하는 서비스',
                metrics: ['조회 41', '좋아요 9', '주워가기 6'],
                time: '오후 8:45',
              },
            ].map((idea) => (
              <div
                key={idea.title}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  padding: '18px',
                  borderRadius: '22px',
                  border: '1px solid rgba(226, 232, 240, 1)',
                  background: '#ffffff',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                  gap: '10px',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#64748b',
                }}
              >
                  <span>{idea.index}</span>
                  <span>익명</span>
                  <span>{idea.time}</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    fontSize: '22px',
                    fontWeight: 700,
                    color: '#111827',
                    letterSpacing: '-0.03em',
                  }}
                >
                  {idea.title}
                </div>

                <div
                  style={{
                    display: 'flex',
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#475569',
                  }}
                >
                  {idea.preview}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '8px',
                  }}
                >
                  {idea.metrics.map((metric, index) => (
                    <div
                      key={`${idea.title}-${index}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '34px',
                        padding: '0 12px',
                        borderRadius: '999px',
                        background:
                          index === 2 ? 'rgba(37, 99, 235, 0.12)' : 'rgba(241, 245, 249, 1)',
                        color: index === 2 ? '#2563eb' : '#64748b',
                        fontSize: '13px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {metric}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  );
}
