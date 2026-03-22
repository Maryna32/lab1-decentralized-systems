import { useState } from "react";

function leftRotate(n: number, s: number): number {
  return ((n << s) | (n >>> (32 - s))) >>> 0;
}

export function sha1(message: string): string {
  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;

  const msgBytes: number[] = [];
  for (let i = 0; i < message.length; i++) {
    const code = message.charCodeAt(i);
    if (code < 128) {
      msgBytes.push(code);
    } else if (code < 2048) {
      msgBytes.push((code >> 6) | 0xc0);
      msgBytes.push((code & 0x3f) | 0x80);
    } else {
      msgBytes.push((code >> 12) | 0xe0);
      msgBytes.push(((code >> 6) & 0x3f) | 0x80);
      msgBytes.push((code & 0x3f) | 0x80);
    }
  }

  const msgLenBits = msgBytes.length * 8;

  msgBytes.push(0x80);
  while (msgBytes.length % 64 !== 56) {
    msgBytes.push(0x00);
  }
  for (let i = 7; i >= 0; i--) {
    msgBytes.push((msgLenBits / Math.pow(2, i * 8)) & 0xff);
  }

  for (let chunkStart = 0; chunkStart < msgBytes.length; chunkStart += 64) {
    const w: number[] = [];

    for (let i = 0; i < 16; i++) {
      w[i] =
        (msgBytes[chunkStart + i * 4] << 24) |
        (msgBytes[chunkStart + i * 4 + 1] << 16) |
        (msgBytes[chunkStart + i * 4 + 2] << 8) |
        msgBytes[chunkStart + i * 4 + 3];
      w[i] = w[i] >>> 0;
    }

    for (let i = 16; i < 80; i++) {
      w[i] = leftRotate(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;

    for (let i = 0; i < 80; i++) {
      let f: number;
      let k: number;

      if (i <= 19) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (i <= 39) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (i <= 59) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }

      const temp = (leftRotate(a, 5) + f + e + k + w[i]) >>> 0;
      e = d;
      d = c;
      c = leftRotate(b, 30);
      b = a;
      a = temp;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }

  return [h0, h1, h2, h3, h4]
    .map((h) => h.toString(16).padStart(8, "0"))
    .join("");
}

export default function HashFunc() {
  const [message, setMessage] = useState<string>("");
  const [hash, setHash] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const run = () => {
    setHash(sha1(message));
  };

  const clear = () => {
    setMessage("");
    setHash(null);
  };

  const copy = () => {
    if (hash) {
      navigator.clipboard.writeText(hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="root">
      <div className="container">
        <div className="header">
          <span className="header-title">SHA-1</span>
        </div>

        <div className="input-group">
          <label className="label">Текст</label>
          <div className="field-wrapper">
            <textarea
              className="textarea"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setHash(null);
              }}
              placeholder="Введіть текст..."
              rows={4}
            />
            {message && (
              <button className="clear-btn" onClick={clear}>
                ✕
              </button>
            )}
          </div>
        </div>

        <button className="run-btn" onClick={run}>
          Обчислити хеш
        </button>

        {hash && (
          <div className="result-box">
            <div className="result-header">
              <span className="result-label">SHA-1 хеш</span>
              <button className="copy-btn" onClick={copy}>
                {copied ? "Скопійовано" : "Скопіювати"}
              </button>
            </div>
            <div className="result-text">{hash}</div>
          </div>
        )}
      </div>
    </div>
  );
}
