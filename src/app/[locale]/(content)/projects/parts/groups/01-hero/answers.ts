/** Excerpts from the recorded car case (page kit README, section 2). Ask searches only these. */
export const answers = {
  difference: {
    from: "보고서에서 비교한 두 품번",
    text: "C-U는 견적서의 품번이고 UWB만 써요. C-UB는 시제차의 품번이고 UWB와 Bluetooth를 함께 써요.",
    words: ["달라", "다른", "차이", "비교", "견적", "뭐예요", "c-u"],
  },
  replace: {
    from: "미국 규제 담당 AI",
    text: "추가로 제시된 조건대로라면 C-UB는 “교체가 기본 방침”입니다.",
    words: ["왜", "바꿔", "바꾸", "교체", "이유", "c-ub", "시제차", "bluetooth", "블루투스"],
  },
  open: {
    from: "보고서의 남은 것",
    text: "…실제 양산차에 탑재할 품번이 미확정이므로, C의 양산 채택 승인은 유보합니다.",
    words: ["아직", "못", "남은", "미정", "미확정", "유보", "양산", "모르"],
  },
  sources: {
    from: "토론에 넣은 자료",
    text: "미국 정부가 공개한 규칙 원문 12곳이에요. 15 CFR Part 791 Subpart D, 2026년 12월 18일판이에요.",
    words: ["자료", "근거", "출처", "문서", "규칙", "원문", "봤"],
  },
};
export type AnswerKey = keyof typeof answers;

/** The entry sharing the most words with the question, or undefined when none match. */
export function findAnswer(question: string): AnswerKey | undefined {
  // "c-ub" also contains "c-u": drop it so naming one part does not count for both.
  const text = question.toLowerCase();
  const onlyUb = !/c-u(?!b)/.test(text);
  const score = (key: AnswerKey) => answers[key].words.filter(word => text.includes(word) && !(word === "c-u" && onlyUb)).length;
  const best = (Object.keys(answers) as AnswerKey[]).sort((a, b) => score(b) - score(a))[0];
  return score(best) ? best : undefined;
}
