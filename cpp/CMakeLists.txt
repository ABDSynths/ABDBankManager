cmake_minimum_required(VERSION 3.22)
project(ABDBankManagerCore VERSION 0.1.0 LANGUAGES CXX C)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(NOT TARGET ABDShared::BankManagerCore)
    set(ABDSHARED_BUILD_BANKMANAGER ON CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_HARDWAREDRIVERS ON CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_DSPCORE_TESTS OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_DSPEFFECTS_TESTS OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_SYNTHCORE_TESTS OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_AUTOUPDATER OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_AUDIOCOMPARATOR OFF CACHE BOOL "" FORCE)
    set(ABDSHARED_BUILD_PLUGINWRAPPER OFF CACHE BOOL "" FORCE)
    if(EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/../../ABDShared/Code/CMakeLists.txt")
        add_subdirectory("${CMAKE_CURRENT_SOURCE_DIR}/../../ABDShared/Code" "${CMAKE_BINARY_DIR}/ABDShared_build")
    else()
        include(FetchContent)
        FetchContent_Declare(
            ABDShared
            GIT_REPOSITORY https://github.com/ajabadia/ABDShared.git
            GIT_TAG        main
            GIT_SHALLOW    TRUE
        )
        FetchContent_MakeAvailable(ABDShared)
    endif()
endif()

add_library(ABDBankManagerCore INTERFACE)
add_library(ABDBankManager::ABDBankManagerCore ALIAS ABDBankManagerCore)

target_link_libraries(ABDBankManagerCore INTERFACE
    ABDShared::BankManagerCore
    ABDShared::HardwareDrivers
)

target_include_directories(ABDBankManagerCore INTERFACE
    ${CMAKE_CURRENT_SOURCE_DIR}
    ${CMAKE_CURRENT_BINARY_DIR}
    ${CMAKE_CURRENT_SOURCE_DIR}/..
)

target_compile_features(ABDBankManagerCore INTERFACE cxx_std_20)

if(BUILD_TESTING)
    add_executable(ABDBankManagerCoreTests
        tests/BankManagerCoreTests.cpp
    )
    target_link_libraries(ABDBankManagerCoreTests PRIVATE ABDBankManagerCore)
    add_test(NAME ABDBankManagerCoreTests COMMAND ABDBankManagerCoreTests)
endif()
