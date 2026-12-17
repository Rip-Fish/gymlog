package com.soo.gymlog;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RestAlarmPlugin.class);
        super.onCreate(savedInstanceState);
        applyAlarmFlags(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        applyAlarmFlags(intent);
    }

    /** 알람으로 열렸을 때는 잠금화면 위로 띄우고 화면을 켠다. */
    void applyAlarmFlags(Intent intent) {
        boolean alarm = intent != null && intent.getBooleanExtra(RestAlarmReceiver.EXTRA_ALARM, false);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(alarm);
            setTurnScreenOn(alarm);
        } else if (alarm) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        } else {
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        }
    }

    void clearAlarmFlags() {
        Intent i = getIntent();
        if (i != null) i.removeExtra(RestAlarmReceiver.EXTRA_ALARM);
        applyAlarmFlags(null);
    }
}
