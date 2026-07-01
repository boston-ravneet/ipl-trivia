# Upload these files to your S3 bucket for live updates without rebuilding the app.
#
# Bucket: ravneet-info
# Prefix: ipl/
#
# aws s3 cp src/data/iplDatabase.json s3://ravneet-info/ipl/iplDatabase.json --content-type application/json
# aws s3 cp src/data/iplStats.json s3://ravneet-info/ipl/iplStats.json --content-type application/json
# aws s3 cp src/data/gameConfig.json s3://ravneet-info/ipl/gameConfig.json --content-type application/json
# aws s3 cp assets/splash.mp4 s3://ravneet-info/ipl/splash.mp4 --content-type video/mp4
#
# Ensure bucket/objects are public-read (or use CloudFront).
# Public URLs:
#   https://ravneet-info.s3.amazonaws.com/ipl/iplDatabase.json
#   https://ravneet-info.s3.amazonaws.com/ipl/iplStats.json
#   https://ravneet-info.s3.amazonaws.com/ipl/gameConfig.json
#   https://ravneet-info.s3.amazonaws.com/ipl/splash.mp4
