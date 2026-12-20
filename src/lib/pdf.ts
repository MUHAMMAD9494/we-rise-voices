import QRCode from "qrcode";

/**
 * Pure TypeScript, zero-native-dependency PDF 1.4 generator for official
 * WE RISE VOICES institutional Certificates of Service & Verification Letters.
 * Embeds a true scannable vector QR code directly into the PDF content stream.
 */

function sanitizeAscii(text: string): string {
  return String(text || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022|\u00B7/g, " - ")
    .replace(/\u2026/g, "...")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pdfEsc(text: string): string {
  return sanitizeAscii(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = sanitizeAscii(text);
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Rough average width factor for Helvetica / Times so centered text aligns cleanly. */
function estWidth(text: string, fontSize: number, bold = false): number {
  const clean = sanitizeAscii(text);
  let units = 0;
  for (const ch of clean) {
    if ("ilI1.,:;|!' ".includes(ch)) units += 0.28;
    else if ("mwMW@#%&".includes(ch)) units += 0.82;
    else if (ch >= "A" && ch <= "Z") units += 0.68;
    else units += 0.53;
  }
  return units * fontSize * (bold ? 1.04 : 1.0);
}

function drawVectorQr(url: string, x: number, y: number, boxSize: number): string {
  const qr = QRCode.create(url, { errorCorrectionLevel: "Q" });
  const count = qr.modules.size;
  const quiet = 2;
  const total = count + quiet * 2;
  const cell = boxSize / total;

  const ops: string[] = [];
  // White bordered card behind QR
  ops.push("1 1 1 rg");
  ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${boxSize.toFixed(2)} ${boxSize.toFixed(2)} re f`);
  ops.push("0.008 0.290 0.525 RG 0.8 w");
  ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${boxSize.toFixed(2)} ${boxSize.toFixed(2)} re S`);
  // Dark navy modules (#024A86)
  ops.push("0.008 0.290 0.525 rg");
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) {
        const rx = x + (col + quiet) * cell;
        const ry = y + boxSize - (row + quiet + 1) * cell;
        ops.push(`${rx.toFixed(2)} ${ry.toFixed(2)} ${(cell + 0.08).toFixed(2)} ${(cell + 0.08).toFixed(2)} re f`);
      }
    }
  }
  return ops.join("\n");
}

function assembleSinglePagePdf(width: number, height: number, streamContent: string): Uint8Array {
  const streamBytes = Buffer.from(streamContent, "latin1");
  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width.toFixed(2)} ${height.toFixed(2)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> /Contents 8 0 R >>\nendobj\n`,
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic >>\nendobj\n",
    "7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n",
    `8 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  const chunks: Buffer[] = [Buffer.from("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", "latin1")];
  const offsets: number[] = [0];
  let offset = chunks[0].length;

  for (const obj of objects) {
    offsets.push(offset);
    const b = Buffer.from(obj, "latin1");
    chunks.push(b);
    offset += b.length;
  }

  const xrefStart = offset;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n`, "0000000000 65535 f \n"];
  for (let i = 1; i <= objects.length; i++) {
    xrefLines.push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  xrefLines.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );
  chunks.push(Buffer.from(xrefLines.join(""), "latin1"));

  return new Uint8Array(Buffer.concat(chunks));
}

export interface CredentialDocInput {
  fullName: string;
  code: string;
  position: string;
  leadershipLabel: string;
  locationLabel: string;
  statusLabel: string;
  interests: string[];
  joinedOn: string | null;
  executiveDirectorName: string;
  executiveDirectorTitle: string;
  parentOrgName: string;
  contactEmail: string;
  contactLocation: string;
  verifyUrl: string;
  portalUrl: string;
  issuedDate: string;
}

function cmdText(
  font: "F1" | "F2" | "F3" | "F4",
  size: number,
  x: number,
  y: number,
  text: string,
  rgb: string
): string {
  return `${rgb} rg\nBT /${font} ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${pdfEsc(text)}) Tj ET`;
}

function cmdCenterText(
  font: "F1" | "F2" | "F3" | "F4",
  size: number,
  pageWidth: number,
  y: number,
  text: string,
  rgb: string
): string {
  const w = estWidth(text, size, font === "F2" || font === "F4");
  const x = Math.max(48, (pageWidth - w) / 2);
  return cmdText(font, size, x, y, text, rgb);
}

/**
 * Generates an A4 Landscape Official Certificate of Service & Advocacy PDF.
 */
export function buildAdvocateCertificatePdf(input: CredentialDocInput): Uint8Array {
  const W = 841.89;
  const H = 595.28;
  const ops: string[] = [];

  // Warm archival ivory canvas
  ops.push("0.988 0.984 0.969 rg");
  ops.push(`0 0 ${W.toFixed(2)} ${H.toFixed(2)} re f`);

  // Outer institutional deep cobalt border
  ops.push("0.008 0.290 0.525 RG 5 w");
  ops.push(`22 22 ${(W - 44).toFixed(2)} ${(H - 44).toFixed(2)} re S`);
  // Inner gold trim border
  ops.push("0.945 0.620 0.043 RG 1.4 w");
  ops.push(`31 31 ${(W - 62).toFixed(2)} ${(H - 62).toFixed(2)} re S`);

  // Top dark navy header ribbon
  ops.push("0.008 0.196 0.365 rg");
  ops.push(`31 ${(H - 118).toFixed(2)} ${(W - 62).toFixed(2)} 87 re f`);
  // Gold bottom stripe under ribbon
  ops.push("0.945 0.620 0.043 rg");
  ops.push(`31 ${(H - 122).toFixed(2)} ${(W - 62).toFixed(2)} 4 re f`);

  // Header typography
  ops.push(cmdText("F2", 22, 58, H - 72, "WE RISE VOICES", "1 1 1"));
  ops.push(cmdText("F3", 12, 58, H - 92, "From Local Voices to Global Impact", "0.988 0.827 0.302"));
  ops.push(
    cmdText(
      "F1",
      8.5,
      58,
      H - 108,
      `AN INITIATIVE OF ${input.parentOrgName.toUpperCase()}`,
      "0.729 0.902 0.992"
    )
  );

  // Official Credential Pill on top right
  ops.push("0.961 0.620 0.043 rg");
  ops.push(`${(W - 220).toFixed(2)} ${(H - 88).toFixed(2)} 162 28 re f`);
  ops.push(cmdText("F4", 11.5, W - 204, H - 78, `ID: ${input.code}`, "0.008 0.118 0.227"));
  ops.push(cmdText("F1", 8, W - 218, H - 105, "OFFICIALLY VERIFIABLE CREDENTIAL", "0.600 0.965 0.894"));

  // Main Certificate Heading
  ops.push(cmdCenterText("F2", 11, W, H - 160, "OFFICIAL INSTITUTIONAL RECOGNITION", "0.055 0.455 0.565"));
  ops.push(cmdCenterText("F2", 26, W, H - 194, "CERTIFICATE OF ACTIVE ADVOCACY & SERVICE", "0.008 0.212 0.396"));

  // Decorative divider rule
  ops.push("0.945 0.620 0.043 RG 1.2 w");
  ops.push(`${(W / 2 - 120).toFixed(2)} ${(H - 208).toFixed(2)} m ${(W / 2 + 120).toFixed(2)} ${(H - 208).toFixed(2)} l S`);

  ops.push(cmdCenterText("F3", 14, W, H - 236, "This is to officially certify that", "0.22 0.28 0.36"));

  // Advocate Name
  const nameSize = input.fullName.length > 30 ? 24 : 30;
  ops.push(cmdCenterText("F2", nameSize, W, H - 276, input.fullName.toUpperCase(), "0.008 0.290 0.525"));

  // Role & Location
  ops.push(
    cmdCenterText(
      "F2",
      13,
      W,
      H - 304,
      `${input.position}  (${input.leadershipLabel})  -  ${input.locationLabel}`,
      "0.055 0.455 0.565"
    )
  );

  // Institutional Citation
  const citation =
    `is a duly accredited, ${input.statusLabel.toLowerCase()} youth advocate of WE RISE VOICES, recognised for responsible, evidence-informed, non-partisan community advocacy, constructive storytelling, and civic participation under the institutional philosophy "Amplify, Not Attack."`;
  const lines = wrapText(citation, 92);
  let cy = H - 338;
  for (const line of lines) {
    ops.push(cmdCenterText("F1", 11, W, cy, line, "0.18 0.24 0.32"));
    cy -= 17;
  }

  // Interests line if present
  if (input.interests.length > 0) {
    ops.push(
      cmdCenterText(
        "F1",
        9.5,
        W,
        cy - 8,
        `Advocacy Focus Areas: ${input.interests.slice(0, 6).join("  -  ")}`,
        "0.35 0.42 0.50"
      )
    );
  }

  // Bottom Left: Executive Director Signature Block
  const sigY = 104;
  ops.push("0.008 0.290 0.525 RG 0.8 w");
  ops.push(`64 ${sigY} m 285 ${sigY} l S`);
  const cleanEdName = input.executiveDirectorName.replace(/^\[+/, "");
  ops.push(cmdText("F2", 11, 64, sigY - 16, cleanEdName, "0.008 0.212 0.396"));
  ops.push(cmdText("F1", 9.5, 64, sigY - 30, input.executiveDirectorTitle, "0.28 0.34 0.42"));
  ops.push(cmdText("F1", 8.5, 64, sigY - 46, `Issued: ${input.issuedDate}   |   Status: ${input.statusLabel}`, "0.42 0.48 0.56"));

  // Bottom Center: Institutional Seal Stamp
  ops.push("0.055 0.455 0.565 RG 1.2 w");
  ops.push(`345 64 170 52 re S`);
  ops.push(cmdText("F2", 9, 360, 99, "OFFICIAL DIGITAL CREDENTIAL", "0.008 0.290 0.525"));
  ops.push(cmdText("F4", 9, 360, 84, `CODE: ${input.code}`, "0.055 0.455 0.565"));
  ops.push(cmdText("F1", 7.5, 360, 71, "Verify live status online via QR", "0.35 0.42 0.50"));

  // Bottom Right: True Scannable Vector QR Code
  const qrSize = 86;
  const qrX = W - 64 - qrSize;
  const qrY = 66;
  ops.push(drawVectorQr(input.verifyUrl, qrX, qrY, qrSize));
  ops.push(cmdText("F2", 7.8, qrX - 6, qrY - 12, "SCAN TO VERIFY LIVE", "0.008 0.290 0.525"));
  ops.push(cmdText("F1", 7, qrX - 18, qrY - 22, input.portalUrl.replace(/^https?:\/\//, ""), "0.38 0.44 0.52"));

  return assembleSinglePagePdf(W, H, ops.join("\n"));
}

/**
 * Generates an A4 Portrait Official Verification & Confirmation Letter PDF.
 */
export function buildAdvocateVerificationLetterPdf(input: CredentialDocInput): Uint8Array {
  const W = 595.28;
  const H = 841.89;
  const ops: string[] = [];

  // White page
  ops.push("1 1 1 rg");
  ops.push(`0 0 ${W.toFixed(2)} ${H.toFixed(2)} re f`);

  // Letterhead Banner
  ops.push("0.008 0.196 0.365 rg");
  ops.push(`0 ${(H - 118).toFixed(2)} ${W.toFixed(2)} 118 re f`);
  ops.push("0.945 0.620 0.043 rg");
  ops.push(`0 ${(H - 123).toFixed(2)} ${W.toFixed(2)} 5 re f`);

  ops.push(cmdText("F2", 22, 48, H - 52, "WE RISE VOICES", "1 1 1"));
  ops.push(cmdText("F3", 11.5, 48, H - 70, "From Local Voices to Global Impact", "0.988 0.827 0.302"));
  ops.push(cmdText("F1", 8.5, 48, H - 88, `Parent Organisation: ${input.parentOrgName}`, "0.78 0.91 0.99"));
  ops.push(
    cmdText(
      "F1",
      8.5,
      48,
      H - 102,
      `${input.contactLocation}${input.contactEmail ? `  |  ${input.contactEmail}` : ""}`,
      "0.78 0.91 0.99"
    )
  );

  // Reference & Date Row
  const year = new Date().getFullYear();
  ops.push(cmdText("F4", 9.5, 48, H - 154, `REF: WRV/VER/${year}/${input.code}`, "0.008 0.290 0.525"));
  ops.push(cmdText("F1", 9.5, W - 210, H - 154, `Date: ${input.issuedDate}`, "0.20 0.26 0.34"));

  // Divider
  ops.push("0.85 0.89 0.93 RG 0.8 w");
  ops.push(`48 ${(H - 168).toFixed(2)} m ${(W - 48).toFixed(2)} ${(H - 168).toFixed(2)} l S`);

  // Salutation & Subject
  ops.push(cmdText("F2", 11, 48, H - 196, "TO WHOM IT MAY CONCERN,", "0.05 0.12 0.22"));
  ops.push(
    cmdText(
      "F2",
      12,
      48,
      H - 224,
      "OFFICIAL CONFIRMATION & CREDENTIAL VERIFICATION LETTER",
      "0.008 0.290 0.525"
    )
  );
  ops.push("0.945 0.620 0.043 RG 1.4 w");
  ops.push(`48 ${(H - 231).toFixed(2)} m 365 ${(H - 231).toFixed(2)} l S`);

  // Body paragraphs
  const paragraphs = [
    `This letter formally confirms that ${input.fullName.toUpperCase()} (Official Credential Code: ${input.code}) is an officially recognised ${input.statusLabel.toLowerCase()} member of WE RISE VOICES, serving in the capacity of ${input.position} (${input.leadershipLabel}) representing ${input.locationLabel}.`,
    `WE RISE VOICES is a youth-led advocacy, storytelling, and community engagement platform operating under the institutional oversight of ${input.parentOrgName}. Guided by our core philosophy, "Amplify, Not Attack," our advocates champion responsible, factual, non-partisan civic participation, youth leadership, human dignity, and constructive community dialogue.`,
    input.interests.length > 0
      ? `In their service with WE RISE VOICES, ${input.fullName} contributes to community engagement and responsible advocacy across the following areas: ${input.interests.join(", ")}.`
      : `In their service with WE RISE VOICES, ${input.fullName} actively contributes to grassroots youth engagement, responsible digital storytelling, and community advocacy.`,
    `This verification letter is issued in good faith for academic, fellowship, scholarship, partnership, or institutional verification purposes. Any institution may verify the live validity of this credential in real time by scanning the embedded QR code below or entering ${input.code} at ${input.portalUrl}.`,
  ];

  let y = H - 262;
  for (const para of paragraphs) {
    const wrapped = wrapText(para, 82);
    for (const line of wrapped) {
      ops.push(cmdText("F1", 10.8, 48, y, line, "0.14 0.19 0.26"));
      y -= 16;
    }
    y -= 10;
  }

  // Credential Summary Box
  const boxTop = Math.max(y - 4, 240);
  const boxH = 74;
  ops.push("0.953 0.969 0.988 rg");
  ops.push(`48 ${(boxTop - boxH).toFixed(2)} ${(W - 96).toFixed(2)} ${boxH} re f`);
  ops.push("0.008 0.290 0.525 RG 0.8 w");
  ops.push(`48 ${(boxTop - boxH).toFixed(2)} ${(W - 96).toFixed(2)} ${boxH} re S`);

  ops.push(cmdText("F2", 9, 62, boxTop - 18, "CREDENTIAL SUMMARY", "0.008 0.290 0.525"));
  ops.push(cmdText("F1", 9.5, 62, boxTop - 35, `Full Name: ${input.fullName}`, "0.10 0.16 0.24"));
  ops.push(cmdText("F1", 9.5, 62, boxTop - 50, `Role: ${input.position} (${input.leadershipLabel})`, "0.10 0.16 0.24"));
  ops.push(cmdText("F1", 9.5, 62, boxTop - 65, `Location: ${input.locationLabel}`, "0.10 0.16 0.24"));
  ops.push(cmdText("F4", 9.5, 340, boxTop - 35, `ID Code: ${input.code}`, "0.008 0.290 0.525"));
  ops.push(cmdText("F1", 9.5, 340, boxTop - 50, `Standing: ${input.statusLabel}`, "0.055 0.455 0.565"));
  ops.push(
    cmdText(
      "F1",
      9.5,
      340,
      boxTop - 65,
      `Member Since: ${input.joinedOn || "Verified Registry"}`,
      "0.10 0.16 0.24"
    )
  );

  // Signatory Block (Bottom Left) + Scannable Vector QR (Bottom Right)
  const cleanEdName = input.executiveDirectorName.replace(/^\[+/, "");
  ops.push(cmdText("F1", 10, 48, 178, "Yours faithfully,", "0.18 0.24 0.32"));
  ops.push("0.008 0.290 0.525 RG 0.8 w");
  ops.push("48 134 m 265 134 l S");
  ops.push(cmdText("F2", 11, 48, 118, cleanEdName, "0.008 0.212 0.396"));
  ops.push(cmdText("F1", 9.5, 48, 104, input.executiveDirectorTitle, "0.26 0.32 0.40"));
  ops.push(cmdText("F1", 8.5, 48, 90, input.parentOrgName, "0.42 0.48 0.56"));

  const qrSize = 86;
  const qrX = W - 48 - qrSize;
  const qrY = 98;
  ops.push(drawVectorQr(input.verifyUrl, qrX, qrY, qrSize));
  ops.push(cmdText("F2", 7.6, qrX - 2, qrY - 12, "SCAN TO VERIFY LIVE", "0.008 0.290 0.525"));

  // Bottom Footer Strip
  ops.push("0.008 0.196 0.365 rg");
  ops.push(`0 0 ${W.toFixed(2)} 42 re f`);
  ops.push(
    cmdCenterText(
      "F1",
      8,
      W,
      23,
      `WE RISE VOICES  -  Official Verification Portal: ${input.portalUrl}  -  Code: ${input.code}`,
      "0.82 0.93 0.99"
    )
  );
  ops.push(
    cmdCenterText(
      "F1",
      7.2,
      W,
      11,
      "This document is safeguarded and verifiable online. Private personal contact data is intentionally omitted.",
      "0.64 0.82 0.92"
    )
  );

  return assembleSinglePagePdf(W, H, ops.join("\n"));
}
