// 다른 앱(국공립 신규위탁 신청 앱 등)이 원장님 카카오톡으로 알림을 보낼 때 쓰는 창구.
// 두 앱에만 넣어 둔 비밀값(KAKAO_RELAY_KEY)이 맞을 때만 보낸다.
import { sendKakaoMemo, kakaoReady } from '../../../lib/kakao';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req) {
  const key = req.headers.get('x-relay-key') || '';
  if (!process.env.KAKAO_RELAY_KEY || key !== process.env.KAKAO_RELAY_KEY) {
    return Response.json({ ok: false, error: '권한이 없어요.' }, { status: 403 });
  }
  if (!kakaoReady()) return Response.json({ ok: false, error: '카카오 설정(열쇠)이 아직 없어요.' }, { status: 500 });
  const { text } = await req.json().catch(() => ({}));
  if (!text || typeof text !== 'string') return Response.json({ ok: false, error: '보낼 글이 없어요.' }, { status: 400 });
  try {
    await sendKakaoMemo(text.slice(0, 1500));
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
