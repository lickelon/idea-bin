import { ImageResponse } from 'next/og';

export const alt = 'Idea Bin';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px',
          background:
            'linear-gradient(180deg, rgb(248, 250, 252) 0%, rgb(232, 238, 246) 100%)',
          color: 'rgb(17, 24, 39)',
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
              alignItems: 'center',
              gap: '18px',
            }}
          >
            <div
              style={{
                width: '54px',
                height: '54px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '18px',
                background: 'rgb(17, 24, 39)',
                color: 'white',
                fontSize: '24px',
                fontWeight: 800,
                letterSpacing: '-0.04em',
              }}
            >
              IB
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <div
                style={{
                  fontSize: '18px',
                  color: 'rgb(75, 85, 99)',
                  fontWeight: 600,
                }}
              >
                IDEA BIN
              </div>
              <div
                style={{
                  fontSize: '18px',
                  color: 'rgb(107, 114, 128)',
                }}
              >
                Anonymous public feed for discarded ideas
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
            maxWidth: '920px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: '72px',
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: '-0.06em',
            }}
          >
            DISCARD
            <br />
            AND RESTART
          </div>
          <div
            style={{
              fontSize: '30px',
              lineHeight: 1.4,
              color: 'rgb(75, 85, 99)',
            }}
          >
            Discarded ideas can become someone else&apos;s starting point.
          </div>
        </div>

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
              gap: '12px',
            }}
          >
            {['IDEAS', 'LIKES', 'COMMENTS'].map((label) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '122px',
                  height: '52px',
                  padding: '0 18px',
                  borderRadius: '999px',
                  border: '1px solid rgb(209, 213, 219)',
                  background: 'rgba(255, 255, 255, 0.72)',
                  fontSize: '20px',
                  fontWeight: 700,
                  color: 'rgb(55, 65, 81)',
                }}
              >
                {label}
              </div>
            ))}
          </div>
          <div
            style={{
              fontSize: '20px',
              color: 'rgb(107, 114, 128)',
            }}
          >
            ideabin.app
          </div>
        </div>
      </div>
    ),
    size,
  );
}
