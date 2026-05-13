import { NextRequest } from 'next/server';
import { InferenceClient } from '@huggingface/inference';
import { classifyTrauma } from '@/lib/nlp'; // fallback

// Более точные формулировки, соответствующие психологическим категориям
const CANDIDATE_LABELS = [
    'несправедливость и обман',
    'обесценивание и игнорирование',
    'газлайтинг и манипуляции',
    'переработка и выгорание',
    'унижение и оскорбления',
    'финансовая несправедливость',
    'другое',
];

// Маппинг меток к нашим внутренним типам (для совместимости с остальным кодом)
const LABEL_TO_TYPE: Record<string, string> = {
    'несправедливость и обман': 'injustice',
    'обесценивание и игнорирование': 'devaluation',
    'газлайтинг и манипуляции': 'gaslighting',
    'переработка и выгорание': 'overwork',
    'унижение и оскорбления': 'harassment',
    'финансовая несправедливость': 'financial-unfairness',
    'другое': 'other',
};

const HF_TOKEN = process.env.HF_TOKEN;
let hfClient: InferenceClient | null = null;
if (HF_TOKEN) {
    hfClient = new InferenceClient(HF_TOKEN);
}

export async function POST(req: NextRequest) {
    try {
        const { text } = await req.json();

        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return new Response('Отсутствует текст исповеди', { status: 400 });
        }

        if (hfClient) {
            try {
                const result = await hfClient.zeroShotClassification({
                    model: 'joeddav/xlm-roberta-large-xnli', // ✅ более мощная модель
                    inputs: text,
                    parameters: {
                        candidate_labels: CANDIDATE_LABELS,
                        hypothesis_template: 'Этот текст о категории "{}".', // простой шаблон
                        multi_label: false,
                    },
                });

                // Отладка: посмотрим все вероятности (можно убрать в production)
                console.log('Zero-shot result:', {
                    labels: result.map(item => item.label),
                    scores: result.map(item => item.score),
                });

                const topLabel = result[0]?.label;
                const topScore = result[0]?.score;

                // Порог уверенности можно снизить до 0.35 для большей чувствительности
                if (topScore >= 0.35) {
                    const traumaType = LABEL_TO_TYPE[topLabel] || 'other';
                    return Response.json({
                        label: topLabel,
                        type: traumaType,
                        score: topScore,
                    });
                }
                // fallback к "другое"
                return Response.json({
                    label: 'Другое',
                    type: 'other',
                    score: 0,
                });
            } catch (hfError) {
                console.warn('HF API error, using local fallback:', hfError);
            }
        }

        // Локальный fallback
        const localResult = classifyTrauma(text);
        return Response.json({
            label: localResult.label,
            type: localResult.type,
            score: localResult.confidence,
        });
    } catch (error) {
        console.error('Ошибка классификации:', error);
        return new Response('Ошибка классификации', { status: 500 });
    }
}