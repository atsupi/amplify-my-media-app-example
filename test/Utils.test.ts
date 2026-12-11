import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { invokeVideoConvert, getPresignedUrl, getEnvironmentVariable } from '../src/Utils';

// 1. aws-exports.ts のモック
vi.mock('../src/aws-exports.ts', () => ({
  default: {
    aws_user_files_s3_bucket_region: 'ap-northeast-1',
    aws_cloud_logic_custom: [{ endpoint: 'https://example.com' }],
  },
}));

// 2. aws-amplify (Auth) のモック（トップレベル実行のエラー防止）
vi.mock('aws-amplify', () => ({
  Auth: {
    currentCredentials: vi.fn(() => Promise.resolve({})),
    essentialCredentials: vi.fn(() => ({})),
  },
}));

// 3. @aws-sdk/client-s3 と presigner のモック
vi.mock('@aws-sdk/client-s3', () => ({
  S3Client: vi.fn(),
  GetObjectCommand: vi.fn(),
}));

vi.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: vi.fn(),
}));

describe('Utils.ts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  describe('getEnvironmentVariable', () => {
    it('エンドポイントの /item にGETリクエストを送りJSONを返すこと', async () => {
      const mockResponse = { res: 'https://example.com' };
      vi.mocked(global.fetch).mockResolvedValueOnce({
        json: async () => mockResponse,
      } as Response);

      const result = await getEnvironmentVariable();

      // 2. /item が付与されたURLを期待値にする
      expect(global.fetch).toHaveBeenCalledWith('https://example.com/item');
      expect(result).toEqual(mockResponse);
    });
  });

  describe('invokeVideoConvert', () => {
    it('環境変数APIから取得したURLに対して変換リクエストをPOSTできること', async () => {
      vi.mocked(global.fetch)
        .mockResolvedValueOnce({
          json: async () => ({ res: 'https://example.com' }),
        } as Response)
        .mockResolvedValueOnce({
          json: async () => ({ status: 'success' }),
        } as Response);

      const result = await invokeVideoConvert('input/video.mp4', 'output/video.mp4');

      expect(global.fetch).toHaveBeenCalledTimes(2);
      expect(global.fetch).toHaveBeenNthCalledWith(
        2,
        'https://example.com',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ key: 'input/video.mp4', newKey: 'output/video.mp4' }),
        })
      );
      expect(result).toEqual({ status: 'success' });
    });

    it('環境変数APIの取得に失敗した場合、デフォルトのlocalhostにフォールバックすること', async () => {
      vi.mocked(global.fetch)
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          json: async () => ({ status: 'fallback-success' }),
        } as Response);

      const result = await invokeVideoConvert('in.mp4', 'out.mp4');

      expect(global.fetch).toHaveBeenNthCalledWith(
        2,
        'http://localhost:3001/media',
        expect.anything()
      );
      expect(result).toEqual({ status: 'fallback-success' });
    });
  });

  describe('getPresignedUrl', () => {
    it('署名付きURLを生成して返すこと', async () => {
      const mockUrl = 'https://amazonaws.com';
      vi.mocked(getSignedUrl).mockResolvedValueOnce(mockUrl);

      const url = await getPresignedUrl('example-bucket', 'video.mp4');

      expect(getSignedUrl).toHaveBeenCalledTimes(1);
      expect(url).toBe(mockUrl);
    });
  });
});
