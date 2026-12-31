cmake_minimum_required(VERSION 3.22)
project(ABDBankManager VERSION 0.1.0 LANGUAGES CXX C)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(MSVC AND CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
    set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
endif()

include(CTest)

set(ABDSHARED_BUILD_BANKMANAGER ON CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_HARDWAREDRIVERS ON CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_PLUGINWRAPPER ON CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_DSPCORE_TESTS OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_DSPEFFECTS_TESTS OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_SYNTHCORE_TESTS OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_AUTOUPDATER OFF CACHE BOOL "" FORCE)
set(ABDSHARED_BUILD_AUDIOCOMPARATOR OFF CACHE BOOL "" FORCE)

if(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/../ABDShared/Code/CMakeLists.txt")
    add_subdirectory("${CMAKE_CURRENT_SOURCE_DIR}/../ABDShared/Code" "${CMAKE_BINARY_DIR}/ABDShared_build")
else()
    include(FetchContent)
    FetchContent_Declare(
        ABDShared
        GIT_REPOSITORY https://github.com/ABDSynths/ABDShared.git
        GIT_TAG        main
        GIT_SHALLOW    TRUE
    )
    FetchContent_MakeAvailable(ABDShared)
endif()

add_subdirectory(cpp)

option(ABDBANKMANAGER_BUILD_DESKTOP "Build CHOC + libremidi desktop application" ON)
if(NOT EMSCRIPTEN AND ABDBANKMANAGER_BUILD_DESKTOP)
    add_subdirectory(dry)
endif()

add_custom_target(GenerateBuildVersion
    COMMAND node "${CMAKE_SOURCE_DIR}/scripts/build_webui.js"
    WORKING_DIRECTORY "${CMAKE_SOURCE_DIR}"
    COMMENT "Generating BuildVersion.h and buildVersion.js"
    VERBATIM
)

add_custom_target(GenerateRegistry
    COMMAND node "${CMAKE_SOURCE_DIR}/scripts/registry_generator.js"
    WORKING_DIRECTORY "${CMAKE_SOURCE_DIR}"
    COMMENT "Generating ParameterRegistry.gen.h/.cpp and registry.gen.js"
    VERBATIM
)

add_custom_target(GenerateAll DEPENDS GenerateRegistry GenerateBuildVersion)
