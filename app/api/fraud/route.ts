import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    // Parse incoming request
    const contentType = req.headers.get('content-type') || '';
    let formData: FormData;
    let endpoint = 'screen';

    if (contentType.includes('application/json')) {
      const body = await req.json();
      endpoint = body.endpoint || 'screen';
      formData = new FormData();
      for (const key in body.data) {
        if (body.data[key]) {
          formData.append(key, body.data[key]);
        }
      }
    } else if (contentType.includes('multipart/form-data')) {
      // If sent as FormData
      const incomingForm = await req.formData();
      endpoint = incomingForm.get('endpoint')?.toString() || 'screen';
      formData = new FormData();
      for (const [key, value] of incomingForm.entries()) {
        if (key !== 'endpoint') {
          formData.append(key, value);
        }
      }
    } else {
      return NextResponse.json({ error: 'Unsupported content type' }, { status: 400 });
    }

    // Call FraudLabs Pro API
    const response = await fetch(`https://api.fraudlabspro.com/v2/order/${endpoint}`,
      {
        method: 'POST',
        body: formData
      }
    );

    const result = await response.json();
    return NextResponse.json(result, { status: response.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
