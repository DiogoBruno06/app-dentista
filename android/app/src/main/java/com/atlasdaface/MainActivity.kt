package com.atlasdaface

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.lifecycle.viewmodel.compose.viewModel
import com.atlasdaface.ui.AtlasApp
import com.atlasdaface.ui.AtlasTheme
import com.atlasdaface.ui.AtlasViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { AtlasTheme { AtlasApp(viewModel<AtlasViewModel>()) } }
    }
}
