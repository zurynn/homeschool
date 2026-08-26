import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { GeneratedQuestion } from "@/lib/worksheet-generator";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica" },
  title: { fontSize: 16, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  subtitle: { fontSize: 10, color: "#555", marginBottom: 16 },
  explanation: { marginBottom: 16, lineHeight: 1.4 },
  question: { marginBottom: 14 },
  questionPrompt: { fontFamily: "Helvetica-Bold", marginBottom: 4 },
  choice: { marginLeft: 12, marginBottom: 2 },
  answerLine: {
    marginTop: 6,
    height: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#999999",
    borderBottomStyle: "solid",
  },
  answerKeyTitle: { fontSize: 14, fontFamily: "Helvetica-Bold", marginBottom: 12 },
  answerItem: { marginBottom: 10 },
  answerItemHeading: { fontFamily: "Helvetica-Bold", marginBottom: 2 },
});

// Questions first, full answer key on the last page — same convention as
// the homeschool-practice-questions skill's output, for consistency.
export function WorksheetPdf({
  childName,
  subjectName,
  expectationCode,
  explanation,
  questions,
}: {
  childName: string;
  subjectName: string;
  expectationCode: string;
  explanation: string;
  questions: GeneratedQuestion[];
}) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <Text style={styles.title}>
          {subjectName} Practice — {expectationCode}
        </Text>
        <Text style={styles.subtitle}>{childName}</Text>
        <Text style={styles.explanation}>{explanation}</Text>

        {questions.map((q, i) => (
          <View key={q.id} style={styles.question} wrap={false}>
            <Text style={styles.questionPrompt}>
              {i + 1}. {q.prompt}
            </Text>
            {q.type === "MULTIPLE_CHOICE" &&
              q.choices.map((choice, ci) => (
                <Text key={ci} style={styles.choice}>
                  {String.fromCharCode(65 + ci)}. {choice}
                </Text>
              ))}
            {q.type !== "MULTIPLE_CHOICE" && <View style={styles.answerLine} />}
          </View>
        ))}
      </Page>

      <Page size="LETTER" style={styles.page}>
        <Text style={styles.answerKeyTitle}>Answer Key</Text>
        {questions.map((q, i) => (
          <View key={q.id} style={styles.answerItem}>
            <Text style={styles.answerItemHeading}>
              {i + 1}.{" "}
              {q.type === "FREE_RESPONSE" ? "(open-ended — see notes below)" : q.correctAnswer}
            </Text>
            <Text>{q.type === "FREE_RESPONSE" ? q.rubric : q.explanation}</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}
