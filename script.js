let testResults = JSON.parse(localStorage.getItem("testResults") || "[]");
let testCount = testResults.length;
window.addEventListener("DOMContentLoaded", function() {
  document.getElementById("resultHistory").textContent =
    testResults.join("、");
});
function checkMessage() {
  const message = document
    .getElementById("message")
    .value.trim();

  const result = document.getElementById("result");
  const resultHistory = document.getElementById("resultHistory");
  testCount++;
  testResults.push("テスト" + testCount + "回目");
  localStorage.setItem("testResults", JSON.stringify(testResults));
document.getElementById("testHistory").textContent =
  "これまでのテスト回数：" + testCount + "回";
const dailyWarnings = checkDailyConversation(message);
let dailyMessage = "";
  if (!message) {
    result.textContent = "会話を入力してください。";
    return;
  }

  let score = 0;
  let reasons = [];

  // お金を要求する表現
  const moneyRequests = [
  /振り込んで/,
  /振り込むように/,
  /振込を要求/,
  /送金して/,
  /送金するように/,
  /お金を.*送って/,
  /お金を.*要求/,
  /ギフトカード.*買って/,
  /電子マネーを買って.*番号を教えて/,
　 /ギフトカードを購入して.*番号を伝える/,
  /口座に.*入金して/,
  /ATMで.*手続き/,
  /別の口座へ.*移す/,
  /お金を用意して/,
/口座のお金を.*移す/
];
const authorityPatterns = [
  /警察の関係者/,
  /警察官/,
  /警視庁の.{0,10}(ですが|です|と名乗|と言って)/,
  /警察の人だと(言って|言われ|名乗)/,
  /警察だと(言って|言われ|名乗)/,
  /警察を名乗/,
  /市役所の職員だと(言って|言われ|名乗)/,
  /役所の職員だと(言って|言われ|名乗)/,
];
 const bankPatterns = [
  /銀行の職員だと(言って|言われ|名乗)/,
  /銀行員だと(言って|言われ|名乗)/,
  /銀行の関係者だと(言って|言われ|名乗)/,
  /銀行を名乗/
];
  const familyPatterns = [
  /息子だと(言って|言われ|名乗)/,
  /娘だと(言って|言われ|名乗)/,
  /孫だと(言って|言われ|名乗)/,
  /家族だと(言って|言われ|名乗)/
];
  const personalInfoPatterns = [
  /暗証番号を教えて/,
  /パスワードを教えて/,
  /口座の?番号を.{0,8}(教えて|確認したい|聞きたい|聞かれました?|尋ねられました?)/,
  /口座の情報/,
  /個人情報を教えて/,
  /住所を(教えて|伝えて|知らせて)(ください|ほしい)?/,
  /電話番号を(教えて|伝えて|知らせて)(ください|ほしい|くれませんか|と言われました)/,
  /生年月日を(教えて|確認したい|聞きたい)/,
  /マイナンバーを(教えて|確認したい|聞きたい)/,
];
  // 急がせる表現
  const urgency = [
　　 /今すぐ.*(振り込|送金|購入|支払|手続き|口座)/,
    /今日中に.*(振り込|送金|購入|支払|手続き)/,
    /至急/,
    /急いで/,
    /時間がない/,
    /すぐに手続き/
  ];

 // 秘密にするよう求める表現
const secrecy = [
  /誰にも言わないで/,
  /家族には(絶対に|決して|必ず)?秘密にして/,
  /口外しないで/,
  /誰にも相談しないで/,
  /他の人に話してはいけない/,
  /家族.*(話さないで|伝えないで|相談しないで)/,
  /他の人に話すと罪に問われる/,
  /極秘捜査/,
  /秘密の捜査/
];

  // 個人情報などを求める表現
  const personalInfo = [
    /暗証番号/,
    /パスワード/,
    /認証コード/,
    /口座番号を教えて/,
    /口座番号を聞かれた/,
    /個人情報を教えて/
  ];

  // 過去の出来事らしい表現
  const past = [
    /振り込んだ/,
    /送金した/,
    /買った/,
    /支払った/,
    /昨日/,
    /先週/,
    /以前/
  ];

  // 過去の出来事だけで危険と判定しない
  const isPast = past.some(word => word.test(message));

  const hasMoneyRequest = moneyRequests.some(word =>
  word.test(message)
);

const hasMoneyNegation =
  /振り込むようには?\s*言われませんでした|送金するようには?\s*言われませんでした|振り込まないで|送金しないで|お金を送らないで|振り込む必要はありません|送金は不要/.test(message);
const hasAuthority = authorityPatterns.some(word =>
  word.test(message)
);
if (hasMoneyRequest && !hasMoneyNegation) {
    score += 2;
    reasons.push("お金を要求する表現");
  }
if (hasAuthority) {
  score += 1;
  reasons.push("警察・公的機関などを名乗る表現");
}
  const hasBank = bankPatterns.some(word =>
  word.test(message)
);
  const hasFamily = familyPatterns.some(word =>
  word.test(message)
);
const hasCrimeAccount =
  /口座が犯罪に使われている|口座が犯罪に利用されている|預金口座が犯罪に使われている/.test(message);

if (hasCrimeAccount) {
  score += 2;
  reasons.push("口座が犯罪に使われていると説明する表現");
}
const hasMessageApp =
  /LINE|ライン|メッセージアプリ|SNS|ＳＮＳ/.test(message) &&
  /事情聴取|取調べ|取り調べ/.test(message); 
  
const hasVideoCall =
  /ビデオ通話|テレビ電話|動画通話/.test(message) &&
  /警察手帳|警察の手帳|取調べ|事情聴取/.test(message);
  if (hasMessageApp && !hasVideoCall) {
  score += 2;
  reasons.push(
    "【SNS・メッセージアプリについて】警察がLINEなどのメッセージアプリで事情聴取をすることはありません。相手の要求には応じず、公式窓口に確認してください。"
  );
}
  if (hasVideoCall) {
  score += 2;
  reasons.push(
    "【SNS・ビデオ通話について】警察がSNSで連絡したり、ビデオ通話で警察手帳を見せて取調べをしたりすることはありません。"
  );
}
const hasPoliceDocument =
  /逮捕状|捜索差押許可状|捜査書類/.test(message) &&
  /SNS|ＳＮＳ|LINE|ライン|画像|写真|郵送|送る|送付/.test(message);
const hasPoliceNameSearch =
  /警察官|警察職員|警察の職員|警察です|警視庁|県警/.test(message)&&
  /名前|氏名/.test(message) &&
  /検索|調べて|調べる|確認して/.test(message) &&
  /インターネット|ネット|ウェブ|WEB|Web/.test(message);

if (hasPoliceNameSearch) {
  score += 2;
  reasons.push(
    "【警察職員の名前について】警察がインターネットで警察職員の名前を検索するよう求めることはありません。"
  );
}
if (hasPoliceDocument) {
  score += 2;
  reasons.push(
    "【捜査書類について】警察が逮捕状や捜索差押許可状などの捜査書類を、SNSで画像送信したり、郵送したりすることはありません。"
  );
}
  const hasPolicePhone =
  /警察|警視庁|県警|警察署/.test(message) &&
  /電話|携帯電話|国際電話|非通知/.test(message);


  const hasPhoneNumber =
  /(\+?\d{1,4}[-－ー]?)?0\d{1,4}[-－ー]?\d{1,4}[-－ー]?\d{3,4}/.test(message);
const hasInternationalNumber =
  /[＋+]\d{1,3}(?:[-－ー ]?\d{1,4}){2,4}/.test(message);

if (hasInternationalNumber) {
  score += 1;
  reasons.push(
    "【国際電話について】警視庁は、警察が「＋」から始まる国際電話番号から電話をすることはないと注意喚起しています。相手が警察を名乗っても、公式窓口に確認してください。"
  );
}
  const has0110Number =
  /0\d{1,4}[-－ー ]?\d{1,4}[-－ー ]?0110/.test(message);

if (has0110Number) {
  score += 1;
  reasons.push("末尾が0110の電話番号が記載されています。表示番号だけで本物と判断せず、公式窓口に確認してください");
}
if (hasPhoneNumber && !hasInternationalNumber && !has0110Number) {
  score += 1;
  reasons.push("電話番号が記載されています。公式な連絡先か確認してください");
}
if (hasFamily) {
  score += 1;
  reasons.push("家族を名乗る表現");
}
const hasPersonalInfo = personalInfoPatterns.some(word =>
  word.test(message)
);
if (hasBank) {
  score += 1;
  reasons.push("銀行関係者を名乗る表現");
}
  if (hasPersonalInfo) {
  score += 2;
  reasons.push("個人情報を聞き出そうとする表現");
}
  if (/アプリをインストール|アプリを入れて|アプリをダウンロード|メッセージアプリをインストール|メッセージアプリ.{0,30}インストール|インストールしてください/.test(message)) {
    score += 2;
    reasons.push("アプリのインストールを求める表現");
  }
  if (urgency.some(word => word.test(message))) {
    score += 1;
    reasons.push("急がせる表現");
  }

  if (secrecy.some(word => word.test(message))) {
    score += 3;
    reasons.push("秘密にするよう求める表現");
  }
  if (isPast && reasons.length === 0) {
    result.textContent =
  "今回の文章は過去の出来事について話している可能性があります。危険とは断定できません。" + dailyMessage;
    return;
  }
if (dailyWarnings.length > 0) {
  dailyMessage =
    "\n\n少し気になることがあります。すぐに判断せず、相手の身元を確認してみましょう。困ったときは家族や信頼できる人に相談してください。" +
    "\n\n日常会話から見つかった確認ポイント：\n・" +
    dailyWarnings.join("\n・");

  if (dailyWarnings.length >= 2) {
    dailyMessage +=
      "\n\n複数の確認ポイントが見つかりました。急いで判断せず、家族や信頼できる人と一緒に確認しましょう。";
  }
}

if (score >= 4) {
  testResults[testResults.length - 1] =
    "テスト" + testCount + "回目：強い注意";

  result.textContent =
    "⚠️ 強い注意が必要です。\n\n" +
    "見つかった兆候：\n・" + reasons.join("\n・") +
    "\n\n相手の要求には応じず、連絡をいったん止めて、家族や警察などに確認しましょう。" +
    dailyMessage;

} else if (score >= 1) {
  testResults[testResults.length - 1] =
    "テスト" + testCount + "回目：注意";

  result.textContent =
    "⚠️ 注意が必要な表現があります。\n\n" +
    "見つかった兆候：\n・" + reasons.join("\n・") +
    "\n\n相手の身元や要求を、公式な連絡先から確認しましょう。" +
    dailyMessage;

} else {
  testResults[testResults.length - 1] =
    "テスト" + testCount + "回目：注意なし";

  result.textContent =
    "今回の文章では、登録された危険な表現は見つかりませんでした。\n\n詐欺ではないと断定できるわけではありません。" +
    dailyMessage;
}

resultHistory.textContent = testResults.join("、");
localStorage.setItem("testResults", JSON.stringify(testResults));
}

function hasNegation(message, pattern) {
  const match = message.match(pattern);

  if (!match) return false;

  const position = match.index;
  const before = message.slice(Math.max(0, position - 12), position);

  return /ないで|ません|しない|不要|やめて|しなくて/.test(before);
}

function checkDailyConversation(message) {
  const dailySigns = [
    {
      pattern: /知らない人から.*電話|知らない番号から.*電話|変な人から.*電話|怪しい人から.*電話/,
      reason: "知らない相手からの電話"
    },
    {
      pattern: /口座.*(特別な手続き|変更を求め|送金を求め)|還付金.*(手続き|受け取)/,
      reason: "お金や口座に関する手続き"
    },
    {
      pattern: /家族に.*(心配をかけたくない|迷惑をかけたくない)|家族には.*(言いたくない|相談しにくい)|誰にも相談できない|誰にも相談できず|話し相手がいない|寂しいと感じ/,
      reason: "家族や周囲に相談しにくい・孤独を感じている様子"
    },
    {
      pattern: /何度も.*電話|毎日のように.*電話/,
      reason: "繰り返し連絡が来ている様子"
    },
    {
      pattern: /電話.*相手.*(息子|娘|孫|家族).*(だと言って|と言って).*声が.*(違|おかし)/,
      reason: "家族を名乗る相手の声に違和感"
    },
    {
      pattern:/どうしたらいいかわからない|どうすればいいかわからない|不安で仕方がない|とても不安|不安です|不安に感じ/,
      reason: "不安や困惑を感じている様子"
    },
    {
      pattern: /相手を信用している|信用してしま(った|い)|言われたことを信じている/,
      reason: "相手の説明を信用している様子"
    },
    {
      pattern: /自分で何とかしなければ|自分だけで解決しよう|誰にも頼りたくない/,
      reason: "一人で問題を解決しようとしている様子"
    }
  ];
  const isWrongNumber =
    /間違い電話|電話番号を間違えた|間違えて電話/.test(message);
  return dailySigns
  .filter(sign => {
    if (
      isWrongNumber &&
      sign.reason === "知らない相手からの電話"
    ) {
      return false;
    }
    return sign.pattern.test(message);
  })
  .map(sign => sign.reason);
    return dailySigns
    .filter(sign => {
      if (
        isWrongNumber &&
        sign.reason === "知らない相手からの電話"
      ) {
        return false;
      }
      return sign.pattern.test(message);
    })
    .map(sign => sign.reason);
}

function startVoiceInput() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("このブラウザは音声入力に対応していません。");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "ja-JP";
  recognition.interimResults = false;
  recognition.continuous = false;

  recognition.onresult = function(event) {
    let spokenText = "";

    for (let i = 0; i < event.results.length; i++) {
      spokenText += event.results[i][0].transcript;
    }

    document.getElementById("message").value +=
  (document.getElementById("message").value ? " " : "") + spokenText;
  };

  recognition.onerror = function() {
    alert("音声入力ができませんでした。マイクの許可を確認してください。");
  };

  recognition.start();
}
