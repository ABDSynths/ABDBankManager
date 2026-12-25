cmake_minimum_required(VERSION 3.22)
cmake_policy(SET CMP0091 NEW)
if(MSVC)
    set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
endif()

project(ABDBankManager_Dry VERSION 1.0.0 LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(MSVC)
    set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
    foreach(_flag_var CMAKE_CXX_FLAGS CMAKE_CXX_FLAGS_DEBUG CMAKE_CXX_FLAGS_RELEASE CMAKE_CXX_FLAGS_RELWITHDEBINFO CMAKE_CXX_FLAGS_MINSIZEREL CMAKE_C_FLAGS CMAKE_C_FLAGS_DEBUG CMAKE_C_FLAGS_RELEASE CMAKE_C_FLAGS_RELWITHDEBINFO CMAKE_C_FLAGS_MINSIZEREL)
        if(DEFINED ${_flag_var})
            string(REPLACE "/MDd" "/MTd" ${_flag_var} "${${_flag_var}}")
            string(REPLACE "/MD" "/MT" ${_flag_var} "${${_flag_var}}")
        endif()
    endforeach()
endif()

set(BM_ROOT "${CMAKE_CURRENT_LIST_DIR}/..")

if(NOT TARGET ABDShared_Choc OR NOT TARGET libremidi)
    set(ABDSHARED_BUILD_AUTOUPDATER OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_HARDWAREDRIVERS OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_BANKMANAGER OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_AUDIOCOMPARATOR OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_PLUGINWRAPPER ON CACHE BOOL "" FORCE)
    add_subdirectory("${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code" "${CMAKE_BINARY_DIR}/ABDShared_build")
endif()

if(WIN32)
    add_executable(ABDBankManager_DryApp WIN32
        "${CMAKE_CURRENT_LIST_DIR}/BankManagerDryMain.cpp"
        "${CMAKE_CURRENT_LIST_DIR}/DryMidiBridge.h"
        "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code/PluginWrapper/BanksWorkspaceSeeder.cpp"
        "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code/PluginWrapper/BanksWorkspaceService.cpp"
        "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code/PluginWrapper/BanksWorkspaceServiceFs.cpp"
    )
else()
    add_executable(ABDBankManager_DryApp
        "${CMAKE_CURRENT_LIST_DIR}/BankManagerDryMain.cpp"
        "${CMAKE_CURRENT_LIST_DIR}/DryMidiBridge.h"
        "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code/PluginWrapper/BanksWorkspaceSeeder.cpp"
        "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code/PluginWrapper/BanksWorkspaceService.cpp"
        "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code/PluginWrapper/BanksWorkspaceServiceFs.cpp"
    )
endif()

target_include_directories(ABDBankManager_DryApp PRIVATE
    "${CMAKE_CURRENT_LIST_DIR}"
    "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code"
    "${CMAKE_CURRENT_LIST_DIR}/../../ABDShared/Code/PluginWrapper"
)

target_compile_definitions(ABDBankManager_DryApp PRIVATE
    ABDBANKMANAGER_WEBUI_DIST_DIR="${BM_ROOT}/dist/webui"
    NOMINMAX
)

target_link_libraries(ABDBankManager_DryApp PRIVATE
    ABDShared_Choc
    libremidi
)

if(WIN32 AND TARGET ABDBankManager_DryApp AND EXISTS "${BM_ROOT}/Assets/icons/abdbankmanager.rc")
    target_sources(ABDBankManager_DryApp PRIVATE "${BM_ROOT}/Assets/icons/abdbankmanager.rc")
endif()
