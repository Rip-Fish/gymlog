package com.soo.gymlog;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;

/** 휴식 끝 시각에 울리는 알람. '알람 종료'를 누를 때까지 진동(과 소리)이 반복된다. */
public class RestAlarmReceiver extends BroadcastReceiver {
    static final String ACTION_FIRE = "com.soo.gymlog.REST_ALARM_FIRE";
    static final String ACTION_STOP = "com.soo.gymlog.REST_ALARM_STOP";
    static final String EXTRA_ALARM = "restAlarm";
    static final int NOTI_ID = 2001;
    static final String CH_VIB = "rest-alarm-vibrate";
    static final String CH_SOUND = "rest-alarm-sound";
    static final long[] PATTERN = {0, 700, 400, 700, 400, 700, 1200};

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (ACTION_STOP.equals(intent.getAction())) {
            stop(ctx);
            return;
        }
        if (!ACTION_FIRE.equals(intent.getAction())) return;
        String title = intent.getStringExtra("title");
        String body = intent.getStringExtra("body");
        boolean sound = intent.getBooleanExtra("sound", false);
        ensureChannels(ctx);

        Intent open = new Intent(ctx, MainActivity.class)
            .putExtra(EXTRA_ALARM, true)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent openPi = PendingIntent.getActivity(ctx, 11, open, flags);
        PendingIntent stopPi = PendingIntent.getBroadcast(ctx, 12, new Intent(ctx, RestAlarmReceiver.class).setAction(ACTION_STOP), flags);

        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, sound ? CH_SOUND : CH_VIB)
            .setSmallIcon(R.drawable.ic_stat_timer)
            .setColor(0xFF39FF14)
            .setContentTitle(title != null ? title : "휴식 끝")
            .setContentText(body != null ? body : "다음 세트 시작")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(openPi)
            .setFullScreenIntent(openPi, true)
            .setVibrate(PATTERN)
            .addAction(0, "알람 종료", stopPi);
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.notify(NOTI_ID, n);

        // '다른 앱 위에 표시'가 허용돼 있으면 앱을 바로 맨 앞으로 띄운다.
        if (Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(ctx)) {
            try { ctx.startActivity(open); } catch (Exception ignored) {}
        }
    }

    static void ensureChannels(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm.getNotificationChannel(CH_VIB) == null) {
            NotificationChannel c = new NotificationChannel(CH_VIB, "휴식 끝 알람 (진동)", NotificationManager.IMPORTANCE_HIGH);
            c.setSound(null, null);
            c.enableVibration(true);
            c.setVibrationPattern(PATTERN);
            c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            c.setBypassDnd(false);
            nm.createNotificationChannel(c);
        }
        if (nm.getNotificationChannel(CH_SOUND) == null) {
            NotificationChannel c = new NotificationChannel(CH_SOUND, "휴식 끝 알람 (소리)", NotificationManager.IMPORTANCE_HIGH);
            Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            c.setSound(u, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            c.enableVibration(true);
            c.setVibrationPattern(PATTERN);
            c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(c);
        }
    }

    static void stop(Context ctx) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.cancel(NOTI_ID);
        ctx.getSharedPreferences("restAlarm", Context.MODE_PRIVATE).edit().putLong("stoppedAt", System.currentTimeMillis()).apply();
    }
}
