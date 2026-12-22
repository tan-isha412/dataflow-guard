import { detectEmails } from "./email.detector.js";
import { detectPhoneNumbers } from "./phone.detector.js";
import { detectCreditCards } from "./creditCard.detector.js";
import { detectAwsKeys } from "./awsKey.detector.js";
import { detectAwsSecretKeys } from "./awsSecretKey.detector.js";
import { detectGithubTokens } from "./githubToken.detector.js";
import { detectJwts } from "./jwt.detector.js";
import { detectDbConnectionStrings } from "./dbConnString.detector.js";
import { detectGenericSecrets } from "./genericSecret.detector.js";
import { detectIpAddresses } from "./ipAddress.detector.js";
import { detectSlackTokens } from "./slackToken.detector.js";
import { detectStripeKeys } from "./stripeKey.detector.js";
import { detectGoogleApiKeys } from "./googleApiKey.detector.js";
import { detectGoogleOauthTokens } from "./googleOauthToken.detector.js";
import { detectOpenaiApiKeys } from "./openaiApiKey.detector.js";
import { detectAnthropicApiKeys } from "./anthropicApiKey.detector.js";
import { detectNpmTokens } from "./npmToken.detector.js";
import { detectSendgridApiKeys } from "./sendgridApiKey.detector.js";
import { detectTwilioApiKeys } from "./twilioApiKey.detector.js";
import { detectAzureConnectionStrings } from "./azureConnectionString.detector.js";
import { detectPrivateKeys } from "./privateKey.detector.js";
import { detectSsns } from "./ssn.detector.js";
import { detectIbans } from "./iban.detector.js";
import { detectBankRoutingNumbers } from "./bankRoutingNumber.detector.js";
import { detectCryptoSeedPhrases } from "./cryptoSeedPhrase.detector.js";

// This is the fix for Day 6's "TEMPORARY: hardcoded list" comment.
// Every fixed-pattern detector is just a function that takes text
// and returns detections — so they can all sit in one array and be
// run in a loop. Adding a new detector means adding ONE line here,
// not touching inspection.service.js at all.
export const DETECTOR_REGISTRY = [
  detectEmails,
  detectPhoneNumbers,
  detectCreditCards,
  detectAwsKeys,
  detectAwsSecretKeys,
  detectGithubTokens,
  detectJwts,
  detectDbConnectionStrings,
  detectGenericSecrets,
  detectIpAddresses,
  detectSlackTokens,
  detectStripeKeys,
  detectGoogleApiKeys,
  detectGoogleOauthTokens,
  detectOpenaiApiKeys,
  detectAnthropicApiKeys,
  detectNpmTokens,
  detectSendgridApiKeys,
  detectTwilioApiKeys,
  detectAzureConnectionStrings,
  detectPrivateKeys,
  detectSsns,
  detectIbans,
  detectBankRoutingNumbers,
  detectCryptoSeedPhrases
];

export function runAllDetectors(text) {
  return DETECTOR_REGISTRY.flatMap((detect) => detect(text));
}
