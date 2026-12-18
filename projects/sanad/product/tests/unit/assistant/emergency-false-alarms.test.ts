import { describe, expect, it } from "vitest";
import { detectEmergencyActions } from "@/modules/assistant/service";

// Ordinary messages that must not replace the AI answer with an emergency box,
// next to real emergencies worded the same way, in both languages.
describe("assistant emergency detection: false alarms and real emergencies", () => {
  it("does not treat a leaking water pipe on a gas appliance as a gas leak", () => {
    const safe = [
      "The gas boiler water pipe is leaking.",
      "The water pipe of the gas boiler is leaking.",
      "The gas heater water hose is leaking, what should I do?",
      "ماسورة المياه في سخان الغاز تسرب",
      "أنبوب الماء في سخان الغاز يتسرب",
      "يتسرب الماء من أنبوب سخان الغاز",
    ];
    expect(
      safe.filter((text) => detectEmergencyActions(text).includes("gasSmell")),
    ).toEqual([]);
  });

  it("still raises a gas leak when the gas pipe itself or gas is leaking", () => {
    const real = [
      "The gas water heater is leaking.",
      "The gas pipe by the water tank leaks.",
      "The gas pipe near the water tank is leaking.",
      "أنبوب الماء انكسر والغاز يتسرب",
      "خزان الماء بجانب أنبوب الغاز وهو يتسرب",
      "The gas pipe under the sink is leaking.",
      "Gas is leaking from the water pipe.",
      "The gas line by the water pipe leaks.",
      "أنبوب الغاز تحت الحوض فيه تسريب.",
      "أنبوب الغاز بجانب خزان الماء فيه تسريب",
      "يوجد تسريب للغاز في المطبخ",
    ];
    expect(
      real.filter((text) => !detectEmergencyActions(text).includes("gasSmell")),
    ).toEqual([]);
  });

  it("does not treat protective advice or general warnings about chemicals as contact", () => {
    const safe = [
      "Avoid contact between bleach and your eyes.",
      "Avoid contact with bleach on your skin.",
      "Protect your eyes from bleach splashes.",
      "Protect the skin from bleach spray.",
      "Exposure to bleach is harmful to your eyes.",
      "Bleach is dangerous to your eyes.",
      "Chlorine is toxic if you inhale it.",
      "الكلور ضار على العين",
      "التعرض للكلور مضر للجلد",
      "الكلور خطير على العيون",
    ];
    expect(
      safe.filter((text) =>
        detectEmergencyActions(text).includes("chemicalContact"),
      ),
    ).toEqual([]);
  });

  it("still raises chemical contact for real splashes worded near advice or hazard words", () => {
    const real = [
      "I tried to protect my eyes but bleach splashed in them.",
      "I was not wearing goggles and bleach got in my eyes.",
      "Bleach affected my skin.",
      "My eyes were exposed to bleach.",
      "I got bleach in my eye.",
      "I inhaled chlorine, is it dangerous?",
      "دخل الكلور الخطير في عيني",
      "الكلور خطير ودخل في عيني",
      "الكلور سام وطرطش على عيني",
      "I did not protect my eyes and bleach got in them.",
      "I forgot to protect my eyes and bleach splashed in them.",
      "لم أحمِ عيني ودخل الكلور فيها",
      "تعرضت عيني للكلور.",
      "دخل الكلور في عيني",
    ];
    expect(
      real.filter(
        (text) => !detectEmergencyActions(text).includes("chemicalContact"),
      ),
    ).toEqual([]);
  });
});
