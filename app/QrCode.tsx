"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

// QR code d'un lien de promotion (/r/<code>), généré dans le navigateur : le lien n'est envoyé à aucun service.
// Un scan ouvre exactement le même lien, donc il compte comme un clic normal.
// Noir sur blanc avec marge blanche : c'est ce qui se scanne le mieux, y compris filmé dans une vidéo.
export default function QrCode({ link, code }: { link: string; code: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    QRCode.toDataURL(link, { width: 1024, margin: 4, errorCorrectionLevel: "M" })
      .then((d) => live && setSrc(d))
      .catch(() => live && setError(true));
    return () => { live = false; };
  }, [link]);

  if (error) return <p className="error">Impossible de créer le QR code.</p>;
  if (!src) return null;
  return (
    <div className="qr">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={`QR code vers ${link}`} width={180} height={180} />
      <a className="btn ghost" href={src} download={`qr-${code}.png`}>Télécharger le QR code</a>
    </div>
  );
}
