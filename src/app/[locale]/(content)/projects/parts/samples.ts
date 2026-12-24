import moderator from "./shared/media/face-moderator.svg";
import regulation from "./shared/media/face-regulation.svg";
import purchasing from "./shared/media/face-purchasing.svg";
import engineering from "./shared/media/face-engineering.svg";
import sales from "./shared/media/face-sales.svg";
import audit from "./shared/media/face-audit.svg";
import stagePhone from "./shared/media/app-stage-phone-light.webp";
import stagePhoneDark from "./shared/media/app-stage-phone-dark.webp";
import conclusionPhone from "./shared/media/app-conclusion-phone-light.webp";
import conclusionPhoneDark from "./shared/media/app-conclusion-phone-dark.webp";
import flowQuestion from "./groups/03-features/media/flow-question-light.webp";
import flowQuestionDark from "./groups/03-features/media/flow-question-dark.webp";
import flowAnswer from "./groups/03-features/media/flow-answer-light.webp";
import flowAnswerDark from "./groups/03-features/media/flow-answer-dark.webp";
import flowFollowup from "./groups/03-features/media/flow-followup-light.webp";
import flowFollowupDark from "./groups/03-features/media/flow-followup-dark.webp";
import flowReport from "./groups/03-features/media/flow-report-light.webp";
import flowReportDark from "./groups/03-features/media/flow-report-dark.webp";
import form from "./groups/04-how/media/expert-form-light.webp";
import formDark from "./groups/04-how/media/expert-form-dark.webp";
import formPhone from "./groups/04-how/media/expert-form-phone-light.webp";
import formPhoneDark from "./groups/04-how/media/expert-form-phone-dark.webp";
import method from "./groups/05-showing/media/view-method-light.webp";
import methodDark from "./groups/05-showing/media/view-method-dark.webp";
import methodPhone from "./groups/05-showing/media/view-method-phone-light.webp";
import methodPhoneDark from "./groups/05-showing/media/view-method-phone-dark.webp";
import limits from "./groups/05-showing/media/view-limits-light.webp";
import limitsDark from "./groups/05-showing/media/view-limits-dark.webp";
import limitsPhone from "./groups/05-showing/media/view-limits-phone-light.webp";
import limitsPhoneDark from "./groups/05-showing/media/view-limits-phone-dark.webp";
import stageWide from "./groups/03-features/media/stage-wide-light.webp";
import stageWideDark from "./groups/03-features/media/stage-wide-dark.webp";
import translation from "./groups/05-showing/media/view-translation-light.webp";
import translationDark from "./groups/05-showing/media/view-translation-dark.webp";
import translationPhone from "./groups/05-showing/media/view-translation-phone-light.webp";
import translationPhoneDark from "./groups/05-showing/media/view-translation-phone-dark.webp";
import download from "./groups/05-showing/media/view-download-light.webp";
import downloadDark from "./groups/05-showing/media/view-download-dark.webp";
import downloadPhone from "./groups/05-showing/media/view-download-phone-light.webp";
import downloadPhoneDark from "./groups/05-showing/media/view-download-phone-dark.webp";
import copyWide from "./groups/03-features/media/copy-wide-light.webp";
import copyWideDark from "./groups/03-features/media/copy-wide-dark.webp";
import copyPhone from "./groups/03-features/media/copy-phone-light.webp";
import copyPhoneDark from "./groups/03-features/media/copy-phone-dark.webp";
import mapExample from "./groups/04-how/media/map-example-light.webp";
import mapExampleDark from "./groups/04-how/media/map-example-dark.webp";
import mapMethod from "./groups/04-how/media/map-method-light.webp";
import mapMethodDark from "./groups/04-how/media/map-method-dark.webp";
import mapExperts from "./groups/04-how/media/map-experts-light.webp";
import mapExpertsDark from "./groups/04-how/media/map-experts-dark.webp";
import mapLimits from "./groups/04-how/media/map-limits-light.webp";
import mapLimitsDark from "./groups/04-how/media/map-limits-dark.webp";
import mapLive from "./groups/04-how/media/map-live-light.webp";
import mapLiveDark from "./groups/04-how/media/map-live-dark.webp";
import mapQuestion from "./groups/04-how/media/map-question-light.webp";
import mapQuestionDark from "./groups/04-how/media/map-question-dark.webp";
import mapProposal from "./groups/04-how/media/map-proposal-light.webp";
import mapProposalDark from "./groups/04-how/media/map-proposal-dark.webp";
import mapReading from "./groups/04-how/media/map-reading-light.webp";
import mapReadingDark from "./groups/04-how/media/map-reading-dark.webp";
import mapReport from "./groups/04-how/media/map-report-light.webp";
import mapReportDark from "./groups/04-how/media/map-report-dark.webp";
import mapOriginal from "./groups/04-how/media/map-original-light.webp";
import mapOriginalDark from "./groups/04-how/media/map-original-dark.webp";
import mapDownload from "./groups/04-how/media/map-download-light.webp";
import mapDownloadDark from "./groups/04-how/media/map-download-dark.webp";
import mapList from "./groups/04-how/media/map-list-light.webp";
import mapListDark from "./groups/04-how/media/map-list-dark.webp";
import tablePhone from "./shared/media/app-table-phone-light.webp";
import tablePhoneDark from "./shared/media/app-table-phone-dark.webp";
import followupPhone from "./shared/media/app-followup-phone-light.webp";
import followupPhoneDark from "./shared/media/app-followup-phone-dark.webp";
import stageWindow from "./groups/11-next/media/stage-light.webp";
import stageWindowDark from "./groups/11-next/media/stage-dark.webp";

/** The gallery's own pictures for the parts a page can use, by part id. */
export const media = {
  "flow-diagram": {
    center: moderator,
    seats: [
      { face: regulation, color: "#d3a13c" }, { face: purchasing, color: "#a678d0" }, { face: engineering, color: "#3fb3c4" },
      { face: sales, color: "#c478c9" }, { face: audit, color: "#4fae80" },
    ],
  },
  "feature-scroll-swap": {
    flowQuestion: [flowQuestion, flowQuestionDark],
    flowAnswer: [flowAnswer, flowAnswerDark],
    flowFollowup: [flowFollowup, flowFollowupDark],
    flowReport: [flowReport, flowReportDark],
  },
  "annotated-shot": {
    media: { wide: [form, formDark], phone: [formPhone, formPhoneDark] },
    fields: { name: [21.2, 11.3], goal: [34.4, 18.5], scope: [54.6, 18.4], criteria: [74.8, 18.3] },
    first: "goal",
  },
  "feature-carousel": {
    method: { wide: [method, methodDark], phone: [methodPhone, methodPhoneDark] },
    limits: { wide: [limits, limitsDark], phone: [limitsPhone, limitsPhoneDark] },
    stage: { wide: [stageWide, stageWideDark], phone: [stagePhone, stagePhoneDark] },
    translation: { wide: [translation, translationDark], phone: [translationPhone, translationPhoneDark] },
    download: { wide: [download, downloadDark], phone: [downloadPhone, downloadPhoneDark] },
    copy: { wide: [copyWide, copyWideDark], phone: [copyPhone, copyPhoneDark] },
  },
  "screen-map": {
    media: {
      prepare: {
        example: [mapExample, mapExampleDark],
        method: [mapMethod, mapMethodDark],
        experts: [mapExperts, mapExpertsDark],
        limits: [mapLimits, mapLimitsDark],
      },
      talk: {
        live: [mapLive, mapLiveDark],
        question: [mapQuestion, mapQuestionDark],
        proposal: [mapProposal, mapProposalDark],
        reading: [mapReading, mapReadingDark],
      },
      result: {
        report: [mapReport, mapReportDark],
        original: [mapOriginal, mapOriginalDark],
        download: [mapDownload, mapDownloadDark],
        list: [mapList, mapListDark],
      },
    },
    samples: ["proposal", "list"],
  },
  "use-cases": {
    rules: [tablePhone, tablePhoneDark],
    changed: [followupPhone, followupPhoneDark],
    views: [stagePhone, stagePhoneDark],
    open: [conclusionPhone, conclusionPhoneDark],
  },
  "product-family": { wide: [stageWindow, stageWindowDark], phone: [stagePhone, stagePhoneDark] },
} as const;
