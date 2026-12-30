#import <AVFoundation/AVFoundation.h>
#import <ImageIO/ImageIO.h>
int main(int c,char**v){@autoreleasepool{
 NSString*dir=@(v[1]),*bid=@(v[2]);NSURL*out=[NSURL fileURLWithPath:@(v[3])];int n=atoi(v[4]),rate=atoi(v[5]),w=864,h=918;
 [[NSFileManager defaultManager] removeItemAtURL:out error:nil];NSError*er=nil;
 AVAssetWriter*wr=[AVAssetWriter assetWriterWithURL:out fileType:AVFileTypeMPEG4 error:&er];wr.shouldOptimizeForNetworkUse=YES;
 AVAssetWriterInput*in=[AVAssetWriterInput assetWriterInputWithMediaType:AVMediaTypeVideo outputSettings:@{AVVideoCodecKey:AVVideoCodecTypeH264,AVVideoWidthKey:@(w),AVVideoHeightKey:@(h),
  AVVideoColorPropertiesKey:@{AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2},
  AVVideoCompressionPropertiesKey:@{AVVideoAverageBitRateKey:@(rate),AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoMaxKeyFrameIntervalKey:@120}}];
 AVAssetWriterInputPixelBufferAdaptor*ad=[AVAssetWriterInputPixelBufferAdaptor assetWriterInputPixelBufferAdaptorWithAssetWriterInput:in sourcePixelBufferAttributes:@{(id)kCVPixelBufferPixelFormatTypeKey:@(kCVPixelFormatType_32BGRA),(id)kCVPixelBufferWidthKey:@(w),(id)kCVPixelBufferHeightKey:@(h)}];
 [wr addInput:in];[wr startWriting];[wr startSessionAtSourceTime:kCMTimeZero];CGColorSpaceRef cs=CGColorSpaceCreateWithName(kCGColorSpaceITUR_709);
 for(int i=0;i<n;i++)@autoreleasepool{NSURL*u=[NSURL fileURLWithPath:[NSString stringWithFormat:@"%@/%@-%03d.jpg",dir,bid,i]];
  CGImageSourceRef s=CGImageSourceCreateWithURL((__bridge CFURLRef)u,nil);CGImageRef im0=CGImageSourceCreateImageAtIndex(s,0,nil),im=CGImageCreateCopyWithColorSpace(im0,cs); // 数值原样进视频，不做色彩换算
  CVPixelBufferRef pb=nil;CVPixelBufferPoolCreatePixelBuffer(nil,ad.pixelBufferPool,&pb);CVPixelBufferLockBaseAddress(pb,0);
  CGContextRef x=CGBitmapContextCreate(CVPixelBufferGetBaseAddress(pb),w,h,8,CVPixelBufferGetBytesPerRow(pb),cs,kCGImageAlphaPremultipliedFirst|kCGBitmapByteOrder32Little);CGContextDrawImage(x,CGRectMake(0,0,w,h),im);CGContextRelease(x);CVPixelBufferUnlockBaseAddress(pb,0);
  while(!in.readyForMoreMediaData)usleep(2000);[ad appendPixelBuffer:pb withPresentationTime:CMTimeMake(i,30)];CVPixelBufferRelease(pb);CGImageRelease(im);CGImageRelease(im0);CFRelease(s);}
 [in markAsFinished];dispatch_semaphore_t g=dispatch_semaphore_create(0);[wr finishWritingWithCompletionHandler:^{dispatch_semaphore_signal(g);}];dispatch_semaphore_wait(g,DISPATCH_TIME_FOREVER);
 printf("%s status %ld %s\n",v[2],(long)wr.status,wr.error?wr.error.description.UTF8String:"");}}
