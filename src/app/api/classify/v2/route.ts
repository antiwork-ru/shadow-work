import { NextRequest } from 'next/server';
import { InferenceClient } from '@huggingface/inference';
import { classifyTrauma } from '@/lib/nlp';

const CANDIDATE_LABELS = [
    'несправедливость и обман',
    'обесценивание и игнорирование',
    'газлайтинг и манипуляции',
    'переработка и выгорание',
    'унижение и оскорбления',
    'финансовая несправедливость',
    'другое',
];

const LABEL_MAP: Record<string, string> = {
    'несправедливость и обман': 'injustice',
    'обесценивание и игнорирование': 'devaluation',
    'газлайтинг и манипуляции': 'gaslighting',
    'переработка и выгорание': 'overwork',
    'унижение и оскорбления': 'harassment',
    'финансовая несправедливость': 'financial-unfairness',
    'другое': 'other',
};

const HF_TOKEN = process.env.HF_TOKEN;
const hfClient = HF_TOKEN ? new InferenceClient(HF_TOKEN) : null;

export async function POST(req: NextRequest) {
    // 1. Declare text in the parent scope so both try and catch can see it
    let text = '';

    try {
        // 2. Safely parse the request body
        const body = await req.json().catch(() => ({}));
        text = body.text;

        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return Response.json({ label: 'Другое', type: 'other', score: 0 });
        }

        let bestLabel = 'Другое';
        let bestType = 'other';
        let bestScore = 0;

        // 1. Пробуем HF API
        if (hfClient) {
            try {
                const result = await hfClient.zeroShotClassification({
                    model: 'joeddav/xlm-roberta-large-xnli',
                    inputs: text,
                    parameters: {
                        candidate_labels: CANDIDATE_LABELS,
                        hypothesis_template: 'Этот текст о категории "{}".',
                        multi_label: false,
                    },
                });

                const topLabel = result[0]?.label;
                const topScore = result[0]?.score;

                if (topScore >= 0.4 && topLabel !== 'другое') {
                    bestLabel = topLabel;
                    bestType = LABEL_MAP[topLabel] || 'other';
                    bestScore = topScore;
                }
            } catch (hfError) {
                console.warn('HF API error, will rely on local classifier:', hfError);
            }
        }

        // 2. Если HF не дал хорошего результата, пробуем локальный
        if (bestScore < 0.4 || bestType === 'other') {
            const localResult = classifyTrauma(text);
            if (localResult.confidence > bestScore) {
                bestLabel = localResult.label;
                bestType = localResult.type;
                bestScore = localResult.confidence;
            }
        }

        // 3. Если всё ещё ничего — возвращаем "другое" с нулевой уверенностью
        if (bestScore === 0) {
            return Response.json({ label: 'Другое', type: 'other', score: 0 });
        }

        return Response.json({
            label: bestLabel,
            type: bestType,
            score: bestScore,
        });
    } catch (error) {
        console.error('Classification error:', error);

        // 3. text is now accessible here!
        // Fallback fallback: if text parsing itself failed, pass an empty string
        const localResult = classifyTrauma(text || '');
        return Response.json({
            label: localResult.label,
            type: localResult.type,
            score: localResult.confidence,
        });
    }
}