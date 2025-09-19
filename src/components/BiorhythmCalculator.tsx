import React, { useMemo } from "react";
import { DateTime } from "luxon";
import { Form, DatePicker, Button, Card, Progress } from "antd";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface BiorhythmValues {
  birthDate?: string;
}

const BiorhythmCalculator: React.FC = () => {
  const [form] = Form.useForm<BiorhythmValues>();
  const values = Form.useWatch([], form);

  const birthDate = useMemo(() => {
    try {
      return values?.birthDate ? DateTime.fromISO(values.birthDate) : null;
    } catch {
      return null;
    }
  }, [values?.birthDate]);

  const today = DateTime.now();

  const calculateBiorhythm = (birthDate: DateTime, targetDate: DateTime) => {
    const daysLived = targetDate.diff(birthDate, "days").days;
    return {
      physical: Math.sin((2 * Math.PI * daysLived) / 23),
      emotional: Math.sin((2 * Math.PI * daysLived) / 28),
      intellectual: Math.sin((2 * Math.PI * daysLived) / 33),
    };
  };

  const biorhythm = birthDate ? calculateBiorhythm(birthDate, today) : null;

  const data = useMemo(() => {
    if (!birthDate) return [];
    const start = today.minus({ days: 15 });
    return Array.from({ length: 31 }, (_, i) => {
      const date = start.plus({ days: i });
      const { physical, emotional, intellectual } = calculateBiorhythm(
        birthDate,
        date
      );
      return {
        date: date.toFormat("dd/LL"),
        Thể_chất: physical * 100,
        Cảm_xúc: emotional * 100,
        Trí_tuệ: intellectual * 100,
      };
    });
  }, [birthDate, today]);

  return (
    <Card
      title="Máy tính Chu kỳ Sinh học"
      style={{ maxWidth: 800, margin: "auto" }}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="Ngày sinh"
          name="birthDate"
          rules={[{ required: true, message: "Vui lòng chọn ngày sinh" }]}
        >
          <DatePicker
            style={{ width: "100%" }}
            onChange={(date) => {
              if (date) {
                form.setFieldValue("birthDate", date.toISOString());
              }
            }}
            allowClear={false}
          />
        </Form.Item>

        {birthDate && (
          <p>
            <b>Ngày sinh đã chọn:</b> {birthDate.toFormat("dd/LL/yyyy")}
          </p>
        )}

        <Form.Item>
          <Button type="primary" htmlType="submit">
            Tính toán
          </Button>
        </Form.Item>
      </Form>

      {biorhythm && (
        <div style={{ marginTop: 24 }}>
          <h3>Kết quả hôm nay ({today.toFormat("dd/LL/yyyy")}):</h3>
          <div style={{ display: "flex", gap: 24 }}>
            <div>
              <p>Thể chất</p>
              <Progress
                type="circle"
                percent={Math.round((biorhythm.physical + 1) * 50)}
              />
            </div>
            <div>
              <p>Cảm xúc</p>
              <Progress
                type="circle"
                percent={Math.round((biorhythm.emotional + 1) * 50)}
              />
            </div>
            <div>
              <p>Trí tuệ</p>
              <Progress
                type="circle"
                percent={Math.round((biorhythm.intellectual + 1) * 50)}
              />
            </div>
          </div>

          <h3 style={{ marginTop: 32 }}>Xu hướng 30 ngày</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[-100, 100]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="Thể_chất"
                stroke="#ff4d4f"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="Cảm_xúc"
                stroke="#40a9ff"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="Trí_tuệ"
                stroke="#73d13d"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};

export default BiorhythmCalculator;
