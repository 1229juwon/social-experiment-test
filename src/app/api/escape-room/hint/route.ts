export async function GET() {
  return Response.json({
    hint: "Base64 디코딩이 필요합니다. atob() 함수를 사용해보세요.",
    stage: 5
  });
}