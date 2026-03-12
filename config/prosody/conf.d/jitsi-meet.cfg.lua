admins = {
    

    

    "focus@auth.jitsi.localhost",
    "jvb@auth.jitsi.localhost"
}

unlimited_jids = {
    "focus@auth.jitsi.localhost",
    "jvb@auth.jitsi.localhost"
}

plugin_paths = { "/prosody-plugins-custom", "/prosody-plugins/", "/prosody-plugins-contrib" }

muc_mapper_domain_base = "jitsi.localhost";
muc_mapper_domain_prefix = "muc";

recorder_prefixes = { "recorder@hidden.meet.jitsi" };

transcriber_prefixes = { "transcriber@hidden.meet.jitsi" };

http_default_host = "jitsi.localhost"







consider_bosh_secure = true;
consider_websocket_secure = true;


smacks_max_unacked_stanzas = 5;
smacks_hibernation_time = 60;
smacks_max_old_sessions = 1;




VirtualHost "jitsi.localhost"

    authentication = "jitsi-anonymous"

    ssl = {
        key = "/config/certs/jitsi.localhost.key";
        certificate = "/config/certs/jitsi.localhost.crt";
    }
    modules_enabled = {
        "bosh";
        "features_identity";
        
        "websocket";
        "smacks"; -- XEP-0198: Stream Management
        
        "conference_duration";
        
        "muc_lobby_rooms";
        
        
        "muc_breakout_rooms";
        
        
        
        
        

    }

    main_muc = "muc.jitsi.localhost"
    
    lobby_muc = "lobby.jitsi.localhost"
    
    

    

    
    breakout_rooms_muc = "breakout.jitsi.localhost"
    

    c2s_require_encryption = true

    

    

VirtualHost "auth.jitsi.localhost"
    ssl = {
        key = "/config/certs/auth.jitsi.localhost.key";
        certificate = "/config/certs/auth.jitsi.localhost.crt";
    }
    modules_enabled = {
        "limits_exception";
        "smacks";
    }
    authentication = "internal_hashed"
    smacks_hibernation_time = 15;



Component "internal-muc.jitsi.localhost" "muc"
    storage = "memory"
    modules_enabled = {
        "muc_hide_all";
        "muc_filter_access";
        }
    restrict_room_creation = true
    muc_filter_whitelist="auth.jitsi.localhost"
    muc_room_locking = false
    muc_room_default_public_jids = true
    muc_room_cache_size = 1000
    muc_tombstones = false
    muc_room_allow_persistent = false

Component "muc.jitsi.localhost" "muc"
    restrict_room_creation = true
    storage = "memory"
    modules_enabled = {
        "muc_hide_all";
        "muc_meeting_id";
        
        "muc_domain_mapper";
        
        "muc_password_whitelist";
        
    }

    -- The size of the cache that saves state for IP addresses
    rate_limit_cache_size = 10000;

    muc_room_cache_size = 10000
    muc_room_locking = false
    muc_room_default_public_jids = true
    
    muc_password_whitelist = {
        "focus@auth.jitsi.localhost";
    }
    muc_tombstones = false
    muc_room_allow_persistent = false

Component "focus.jitsi.localhost" "client_proxy"
    target_address = "focus@auth.jitsi.localhost"

Component "speakerstats.jitsi.localhost" "speakerstats_component"
    muc_component = "muc.jitsi.localhost"


Component "endconference.jitsi.localhost" "end_conference"
    muc_component = "muc.jitsi.localhost"



Component "avmoderation.jitsi.localhost" "av_moderation_component"
    muc_component = "muc.jitsi.localhost"



Component "lobby.jitsi.localhost" "muc"
    storage = "memory"
    restrict_room_creation = true
    muc_tombstones = false
    muc_room_allow_persistent = false
    muc_room_cache_size = 10000
    muc_room_locking = false
    muc_room_default_public_jids = true
    modules_enabled = {
        "muc_hide_all";
    }

    


Component "breakout.jitsi.localhost" "muc"
    storage = "memory"
    restrict_room_creation = true
    muc_room_cache_size = 10000
    muc_room_locking = false
    muc_room_default_public_jids = true
    muc_tombstones = false
    muc_room_allow_persistent = false
    modules_enabled = {
        "muc_hide_all";
        "muc_meeting_id";
        }


Component "metadata.jitsi.localhost" "room_metadata_component"
    muc_component = "muc.jitsi.localhost"
    breakout_rooms_component = "breakout.jitsi.localhost"




Component "polls.jitsi.localhost" "polls_component"
